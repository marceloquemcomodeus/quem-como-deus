
import React, { useState, useMemo } from 'react';
import { Save, Search, CheckCircle, Database, Calendar, X, ArrowRight, Upload, HelpCircle, Clock, Check } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../services/supabaseClient';
import { ChurchLocationType, ScheduleItem } from '../../types';

// Tipos
type ScheduleType = 'mass' | 'confession' | 'office';
const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

interface ImportItem {
    originalText: string;
    status: 'idle' | 'matched' | 'no_match' | 'saved' | 'error';
    matchedLocationId?: string;
    matchedLocationName?: string;
    parsedSchedule: ScheduleItem[];
    errorMsg?: string;
}

const BulkImportSchedules: React.FC = () => {
    const { archdioceses, dioceses, churchLocations, setParishes, setCommunities } = useData();
    
    // Estados do Formulário
    const [rawText, setRawText] = useState('');
    const [scheduleType, setScheduleType] = useState<ScheduleType>('mass');
    const [items, setItems] = useState<ImportItem[]>([]);
    
    // Filtros Hierárquicos
    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');
    const [selParishId, setSelParishId] = useState(''); // Opcional (para focar em comunidades)

    const [isSaving, setIsSaving] = useState(false);

    // Listas Computadas
    const groupedArchs = useMemo(() => {
        const groups: Record<string, typeof archdioceses> = {};
        archdioceses.forEach(arch => {
            const region = arch.region || 'Outros';
            if (!groups[region]) groups[region] = [];
            groups[region].push(arch);
        });
        const sortedRegions = Object.keys(groups).sort();
        return sortedRegions.map(region => ({
            region,
            archs: groups[region].sort((a, b) => a.name.localeCompare(b.name))
        }));
    }, [archdioceses]);

    const filteredDios = useMemo(() => 
        selArchId ? dioceses.filter(d => d.archdioceseId === selArchId).sort((a,b) => a.name.localeCompare(b.name)) : [],
    [dioceses, selArchId]);

    const filteredParishes = useMemo(() => 
        selDioId ? churchLocations.filter(l => l.dioceseId === selDioId && parishTypes.includes(l.type)).sort((a,b) => a.name.localeCompare(b.name)) : [],
    [churchLocations, selDioId]);

    // O universo de busca para o "Match" de nomes
    const searchScopeLocations = useMemo(() => {
        if (selParishId) {
            // Se tem paróquia selecionada, busca entre ela e suas comunidades
            return churchLocations.filter(l => l.id === selParishId || l.parishId === selParishId);
        } else if (selDioId) {
            // Se tem diocese, busca em todas as paróquias e comunidades da diocese
            // (Comunidades podem não ter dioceseId direto no objeto legacy, então filtramos pelo parishId das paróquias da diocese)
            const dioParishIds = churchLocations
                .filter(l => l.dioceseId === selDioId)
                .map(l => l.id);
            return churchLocations.filter(l => l.dioceseId === selDioId || (l.parishId && dioParishIds.includes(l.parishId)));
        }
        return [];
    }, [churchLocations, selDioId, selParishId]);

    // --- LÓGICA DE PARSING ---

    const parseScheduleLine = (line: string): ImportItem => {
        // Formato esperado: "Nome do Local ; Dia = Horas ; Dia = Horas"
        // Ex: "Matriz ; Domingo = 08:00, 19:00 ; Quarta = 19:30"
        
        const parts = line.split(';');
        if (parts.length < 2) {
            return { originalText: line, status: 'error', errorMsg: 'Formato inválido (falta ";")', parsedSchedule: [] };
        }

        const namePart = parts[0].trim().toLowerCase();
        const scheduleParts = parts.slice(1);
        const schedule: ScheduleItem[] = [];

        scheduleParts.forEach(part => {
            const [dayRaw, timesRaw] = part.split('=').map(s => s.trim());
            if (dayRaw && timesRaw) {
                // Normalização básica de dias
                let day = dayRaw;
                if (dayRaw.match(/dom/i)) day = 'Domingo';
                else if (dayRaw.match(/seg/i)) day = 'Segunda-feira';
                else if (dayRaw.match(/ter/i)) day = 'Terça-feira';
                else if (dayRaw.match(/qua/i)) day = 'Quarta-feira';
                else if (dayRaw.match(/qui/i)) day = 'Quinta-feira';
                else if (dayRaw.match(/sex/i)) day = 'Sexta-feira';
                else if (dayRaw.match(/sab/i)) day = 'Sábado';

                // Limpeza de horários (remove letras, mantém números e :)
                const times = timesRaw.split(',').map(t => t.trim().replace(/[^0-9:]/g, '')).filter(t => t.length >= 4);
                
                if (times.length > 0) {
                    schedule.push({ day, times });
                }
            }
        });

        // Fuzzy Matching do Nome
        // Tenta encontrar o local no escopo selecionado que contém o nome digitado
        const match = searchScopeLocations.find(loc => {
            const locName = loc.name.toLowerCase();
            // 1. Match exato
            if (locName === namePart) return true;
            // 2. Contains (ex: "Matriz" encontra "Paróquia Matriz São José")
            if (locName.includes(namePart)) return true;
            // 3. Reverse Contains (ex: "São José" encontra "Comunidade São José")
            if (namePart.includes(locName)) return true;
            return false;
        });

        if (match) {
            // Formata o nome para exibição na tabela
            let displayName = match.name;
            if (parishTypes.includes(match.type)) {
                // Paróquia: Nome (Cidade/UF)
                displayName = `${match.name} (${match.city}/${match.state})`;
            } else {
                // Comunidade: Nome (Bairro) ou Nome (Cidade) se bairro não existir
                displayName = `${match.name} (${match.neighborhood || match.city})`;
            }

            return {
                originalText: line,
                status: 'matched',
                matchedLocationId: match.id,
                matchedLocationName: displayName,
                parsedSchedule: schedule
            };
        } else {
            return {
                originalText: line,
                status: 'no_match',
                errorMsg: 'Local não encontrado no escopo selecionado',
                parsedSchedule: schedule
            };
        }
    };

    const handleProcess = () => {
        if (!selDioId) { alert("Selecione uma Diocese para delimitar a busca."); return; }
        if (!rawText.trim()) return;

        const lines = rawText.split('\n').filter(line => line.trim().length > 0);
        const processedItems = lines.map(parseScheduleLine);
        setItems(processedItems);
    };

    const handleSaveAll = async () => {
        const toSave = items.filter(i => i.status === 'matched');
        if (toSave.length === 0) return;

        setIsSaving(true);
        let savedCount = 0;

        const updatedItems = [...items];

        for (let i = 0; i < updatedItems.length; i++) {
            const item = updatedItems[i];
            if (item.status === 'matched' && item.matchedLocationId) {
                // Descobre em qual tabela salvar com base no objeto original no contexto
                const locationObj = churchLocations.find(l => l.id === item.matchedLocationId);
                if (!locationObj) continue;

                const isParish = parishTypes.includes(locationObj.type);
                const table = isParish ? 'parishes' : 'communities';
                
                // Monta o objeto de update dinâmico (mass_schedule, confession_schedule, etc)
                const column = scheduleType === 'mass' ? 'mass_schedule' : scheduleType === 'confession' ? 'confession_schedule' : 'office_hours';
                
                const { error } = await supabase
                    .from(table)
                    .update({ [column]: item.parsedSchedule })
                    .eq('id', item.matchedLocationId);

                if (!error) {
                    updatedItems[i].status = 'saved';
                    savedCount++;
                    
                    // Atualiza Contexto Local para refletir na UI sem refresh
                    if (isParish) {
                        setParishes(prev => prev.map(p => p.id === item.matchedLocationId ? { ...p, [column === 'mass_schedule' ? 'massSchedule' : column === 'confession_schedule' ? 'confessionSchedule' : 'officeHours']: item.parsedSchedule } : p));
                    } else {
                        setCommunities(prev => prev.map(c => c.id === item.matchedLocationId ? { ...c, [column === 'mass_schedule' ? 'massSchedule' : column === 'confession_schedule' ? 'confessionSchedule' : 'officeHours']: item.parsedSchedule } : c));
                    }

                } else {
                    updatedItems[i].status = 'error';
                    updatedItems[i].errorMsg = error.message;
                }
            }
        }
        setItems(updatedItems);
        setIsSaving(false);
        alert(`${savedCount} horários atualizados com sucesso!`);
    };

    const removeLine = (idx: number) => { setItems(items.filter((_, i) => i !== idx)); };

    return (
        <div className="animate-fade-in pb-12">
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <Calendar size={32} className="text-primary-600" />
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Importação de Horários</h1>
                </div>
                <p className="text-slate-500">Atualize horários de missa, confissão ou secretaria em lote via texto.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* CONFIGURAÇÃO */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide"><Database size={16} /> Escopo de Busca</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">1. Arquidiocese</label>
                                <select 
                                    value={selArchId} 
                                    onChange={e => { setSelArchId(e.target.value); setSelDioId(''); setSelParishId(''); }} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-primary-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Selecione...</option>
                                    {groupedArchs.map(group => (
                                        <optgroup key={group.region} label={`Região ${group.region}`}>
                                            {group.archs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">2. Diocese</label>
                                <select 
                                    value={selDioId} 
                                    onChange={e => { setSelDioId(e.target.value); setSelParishId(''); }} 
                                    disabled={!selArchId} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-slate-700 disabled:bg-slate-50"
                                >
                                    <option value="">Selecione...</option>
                                    {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">3. Paróquia (Opcional)</label>
                                <select 
                                    value={selParishId} 
                                    onChange={e => setSelParishId(e.target.value)} 
                                    disabled={!selDioId} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-slate-700 disabled:bg-slate-50"
                                >
                                    <option value="">Todas da Diocese</option>
                                    {filteredParishes.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.city}/{p.state})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wide"><Upload size={16} /> Dados</h2>
                            <select 
                                value={scheduleType} 
                                onChange={e => setScheduleType(e.target.value as ScheduleType)}
                                className="text-xs bg-slate-100 border-none rounded-lg px-2 py-1 font-bold text-primary-700"
                            >
                                <option value="mass">Missas</option>
                                <option value="confession">Confissões</option>
                                <option value="office">Secretaria</option>
                            </select>
                        </div>
                        
                        <div className="bg-blue-50 p-3 rounded-xl mb-4 border border-blue-100 text-xs text-blue-800 leading-relaxed">
                            <p className="font-bold flex items-center gap-1 mb-1"><HelpCircle size={12}/> Formato Padrão:</p>
                            <code>Nome do Local ; Dia = Horários ; Dia = Horários</code>
                            <br/>
                            <p className="mt-1 italic opacity-80">Ex: Matriz ; Domingo = 08:00, 19:00 ; Quarta = 19h30</p>
                        </div>

                        <textarea 
                            value={rawText}
                            onChange={e => setRawText(e.target.value)}
                            placeholder="Cole os dados aqui..."
                            className="w-full h-64 p-4 border border-slate-300 rounded-xl text-xs font-mono mb-4 focus:ring-2 focus:ring-primary-500 outline-none resize-none bg-slate-50 text-slate-900 leading-relaxed"
                        ></textarea>
                        <button 
                            onClick={handleProcess}
                            disabled={!rawText.trim() || !selDioId}
                            className="w-full bg-slate-800 text-white font-bold py-3 rounded-xl hover:bg-slate-900 transition-colors disabled:opacity-50 shadow-lg active:scale-95"
                        >
                            Processar Texto
                        </button>
                    </div>
                </div>

                {/* RESULTADOS */}
                <div className="lg:col-span-8">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-full min-h-[600px]">
                        <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <div>
                                <h2 className="font-bold text-slate-800">Resultado da Análise</h2>
                                <p className="text-xs text-slate-500">{items.filter(i => i.status === 'matched').length} prontos para salvar</p>
                            </div>
                            <button 
                                onClick={handleSaveAll}
                                disabled={items.filter(i => i.status === 'matched').length === 0 || isSaving}
                                className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-green-700 disabled:opacity-50 transition-all shadow-md active:scale-95 uppercase tracking-wide"
                            >
                                {isSaving ? <CheckCircle className="animate-spin" size={16}/> : <Save size={16}/>}
                                Salvar Tudo
                            </button>
                        </div>

                        <div className="flex-grow overflow-y-auto p-0 bg-slate-50/50 custom-scrollbar">
                            {items.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Clock size={48} className="mb-4 opacity-20" />
                                    <p>Cole o texto e clique em processar.</p>
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-[10px] text-slate-400 font-black uppercase bg-slate-100 border-b border-slate-200 sticky top-0 tracking-widest">
                                        <tr>
                                            <th className="px-4 py-3 w-10">#</th>
                                            <th className="px-4 py-3">Texto Original</th>
                                            <th className="px-4 py-3 text-center"><ArrowRight size={14}/></th>
                                            <th className="px-4 py-3">Local Encontrado</th>
                                            <th className="px-4 py-3">Horários Extraídos</th>
                                            <th className="px-4 py-3 text-center">Status</th>
                                            <th className="px-4 py-3 text-right"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {items.map((item, idx) => (
                                            <tr key={idx} className={`hover:bg-slate-50 transition-colors ${item.status === 'saved' ? 'bg-green-50/30' : item.status === 'no_match' ? 'bg-red-50/30' : ''}`}>
                                                <td className="px-4 py-3 text-slate-400 font-mono text-xs">{idx + 1}</td>
                                                <td className="px-4 py-3 font-medium text-slate-700 max-w-[150px] truncate" title={item.originalText}>
                                                    {item.originalText.split(';')[0]}
                                                </td>
                                                <td className="px-4 py-3 text-center text-slate-300">
                                                    <ArrowRight size={14} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    {item.matchedLocationName ? (
                                                        <span className="font-bold text-primary-700 text-xs">{item.matchedLocationName}</span>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">Não encontrado</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1">
                                                        {item.parsedSchedule.map((s, si) => (
                                                            <span key={si} className="text-[9px] bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 whitespace-nowrap">
                                                                <b>{s.day.substring(0,3)}</b>: {s.times.join(', ')}
                                                            </span>
                                                        ))}
                                                        {item.parsedSchedule.length === 0 && <span className="text-red-400 text-xs">-</span>}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {item.status === 'matched' && <span className="bg-blue-100 text-blue-600 text-[9px] px-2 py-1 rounded font-black uppercase flex justify-center items-center gap-1"><Check size={10}/> OK</span>}
                                                    {item.status === 'saved' && <span className="bg-green-100 text-green-700 text-[9px] px-2 py-1 rounded font-black uppercase">Salvo</span>}
                                                    {item.status === 'no_match' && <span className="bg-red-100 text-red-600 text-[9px] px-2 py-1 rounded font-black uppercase">Erro Nome</span>}
                                                    {item.status === 'error' && <span className="bg-red-100 text-red-600 text-[9px] px-2 py-1 rounded font-black uppercase">Erro Formato</span>}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button onClick={() => removeLine(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                                                        <X size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BulkImportSchedules;
