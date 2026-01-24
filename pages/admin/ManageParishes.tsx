
import React, { useState, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, Loader2, MapPin, Search, CalendarDays, Plus, Clock } from 'lucide-react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { useData } from '../../contexts/DataContext';
import { Parish, ScheduleItem } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;
const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];

// Helper para obter URL permanente da foto
const getGooglePhotoUrl = (photo: any, apiKey: string) => {
    // Tenta obter a referência (não documentada oficialmente no JS API, mas presente no objeto)
    // Se não existir, usa getUrl() que é temporário (melhor que nada)
    const ref = photo.photo_reference || (photo.json && photo.json.photo_reference);
    
    if (ref && apiKey) {
        return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${ref}&key=${apiKey}`;
    }
    // Fallback: URL temporária (expira em ~24h)
    return photo.getUrl({ maxWidth: 800 });
};

// --- SUBCOMPONENT: SCHEDULE EDITOR ---
const DAYS_OPTIONS = [
    "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", 
    "Quinta-feira", "Sexta-feira", "Sábado", 
    "Diariamente", "Dias Úteis", "Finais de Semana", "1ª Sexta-feira", "Quartas e Sextas"
];

const ScheduleEditor: React.FC<{ label: string, schedule: ScheduleItem[], onChange: (s: ScheduleItem[]) => void }> = ({ label, schedule, onChange }) => {
    const addRow = () => onChange([...schedule, { day: DAYS_OPTIONS[0], times: [] }]);
    const removeRow = (index: number) => onChange(schedule.filter((_, i) => i !== index));
    const updateDay = (index: number, day: string) => {
        const newSchedule = [...schedule];
        newSchedule[index] = { ...newSchedule[index], day };
        onChange(newSchedule);
    };
    const addTimeToRow = (index: number, time: string) => {
        if (!time) return;
        const newSchedule = [...schedule];
        const currentTimes = newSchedule[index].times || [];
        if (!currentTimes.includes(time)) {
            newSchedule[index] = { ...newSchedule[index], times: [...currentTimes, time].sort() };
            onChange(newSchedule);
        }
        const input = document.getElementById(`time-${label}-${index}`) as HTMLInputElement;
        if (input) input.value = "";
    };
    const removeTime = (rIdx: number, tIdx: number) => {
        const newSchedule = [...schedule];
        newSchedule[rIdx].times = newSchedule[rIdx].times.filter((_, i) => i !== tIdx);
        onChange(newSchedule);
    };

    return (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-slate-700 text-xs uppercase flex items-center gap-2">
                    <CalendarDays size={14} className="text-primary-500"/> {label}
                </h4>
                <button type="button" onClick={addRow} className="bg-white border border-slate-300 text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-all shadow-sm">
                    <Plus size={14} />
                </button>
            </div>
            <div className="space-y-3">
                {schedule.map((item, rIdx) => (
                    <div key={rIdx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm relative group">
                        <button type="button" onClick={() => removeRow(rIdx)} className="absolute -top-2 -right-2 bg-red-100 text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12}/></button>
                        <select value={item.day} onChange={e => updateDay(rIdx, e.target.value)} className="w-full text-xs font-bold text-slate-700 mb-2 border-none bg-transparent focus:ring-0 p-0 cursor-pointer">
                            {DAYS_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <div className="flex flex-wrap gap-1 mb-2">
                            {item.times.map((t, tIdx) => (
                                <span key={tIdx} className="bg-primary-50 text-primary-700 px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1">
                                    {t} <button type="button" onClick={() => removeTime(rIdx, tIdx)}><X size={10}/></button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input type="time" id={`time-${label}-${rIdx}`} className="flex-grow bg-slate-50 border-slate-200 rounded px-2 py-1 text-xs" />
                            <button type="button" onClick={() => {
                                const input = document.getElementById(`time-${label}-${rIdx}`) as HTMLInputElement;
                                addTimeToRow(rIdx, input.value);
                            }} className="bg-primary-600 text-white px-3 rounded text-[10px] font-bold uppercase">Add</button>
                        </div>
                    </div>
                ))}
                {schedule.length === 0 && <p className="text-xs text-slate-400 italic text-center py-2">Nenhum horário cadastrado.</p>}
            </div>
        </div>
    );
};

const ManageParishes: React.FC = () => {
    const { parishes, setParishes, dioceses, archdioceses } = useData();
    
    // Google Maps Config
    const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';
    const { isLoaded } = useJsApiLoader({ 
        id: 'google-map-script', 
        googleMapsApiKey: apiKey, 
        libraries,
        language: 'pt-BR' // FIX: FORÇA PT-BR
    });
    const [autocomplete, setAutocomplete] = useState<any | null>(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingParish, setEditingParish] = useState<Partial<Parish>>({});
    const [search, setSearch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    // Filtros Hierárquicos
    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');

    const filteredParishes = useMemo(() => parishes.filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [parishes, search]);
    const paginatedParishes = useMemo(() => filteredParishes.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [filteredParishes, currentPage]);

    const handleEdit = (parish: Parish) => {
        setEditingParish({
            ...parish,
            massSchedule: parish.massSchedule || [],
            confessionSchedule: parish.confessionSchedule || [],
            officeHours: parish.officeHours || []
        });
        const dio = dioceses.find(d => d.id === parish.dioceseId);
        if (dio) {
            setSelDioId(dio.id);
            setSelArchId(dio.archdioceseId);
        }
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNew = () => {
        setEditingParish({ 
            status: 'approved', 
            city: '', state: '', 
            massSchedule: [], confessionSchedule: [], officeHours: [] 
        });
        setSelArchId('');
        setSelDioId('');
        setIsFormOpen(true);
    };

    // Google Maps Handler
    const onPlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;

            const extract = (type: string, short = false) => {
                const c = place.address_components?.find((comp: any) => comp.types.includes(type));
                return c ? (short ? c.short_name : c.long_name) : '';
            };

            setEditingParish(prev => {
                // Extração da URL Permanente dentro do callback
                let photoUrl = prev?.imageUrl;
                if (place.photos && place.photos.length > 0) {
                    photoUrl = getGooglePhotoUrl(place.photos[0], apiKey);
                }

                return {
                    ...prev,
                    name: prev?.name || place.name,
                    address: place.formatted_address || '',
                    city: extract('administrative_area_level_2') || extract('locality'),
                    state: extract('administrative_area_level_1', true),
                    neighborhood: extract('sublocality_level_1') || extract('political') || extract('neighborhood'),
                    zipCode: extract('postal_code'),
                    lat: place.geometry.location.lat(),
                    lng: place.geometry.location.lng(),
                    placeId: place.place_id,
                    website: place.website || prev?.website,
                    phone: place.formatted_phone_number || prev?.phone,
                    imageUrl: photoUrl
                };
            });
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selDioId) { alert("Selecione uma Diocese."); return; }
        
        setIsSaving(true);
        try {
            const isNew = !editingParish.id;
            
            const payload = {
                name: editingParish.name,
                diocese_id: selDioId,
                patron_saint: editingParish.patronSaint,
                address: editingParish.address,
                city: editingParish.city,
                state: editingParish.state,
                neighborhood: editingParish.neighborhood,
                zip_code: editingParish.zipCode, // Novo campo
                lat: editingParish.lat, // Novo campo
                lng: editingParish.lng, // Novo campo
                place_id: editingParish.placeId, // Novo campo
                phone: editingParish.phone,
                whatsapp: editingParish.whatsapp,
                email: editingParish.email,
                website: editingParish.website,
                facebook: editingParish.facebook,
                instagram: editingParish.instagram,
                image_url: editingParish.imageUrl,
                description: editingParish.description,
                mass_schedule: editingParish.massSchedule, // JSONB
                confession_schedule: editingParish.confessionSchedule, // JSONB
                office_hours: editingParish.officeHours, // JSONB
                status: editingParish.status || 'approved'
            };

            const { data, error } = isNew
                ? await supabase.from('parishes').insert([payload]).select().single()
                : await supabase.from('parishes').update(payload).eq('id', editingParish.id).select().single();

            if (error) throw error;

            const mapped: Parish = {
                ...data, // snake_case base
                id: data.id,
                dioceseId: data.diocese_id,
                patronSaint: data.patron_saint,
                neighborhood: data.neighborhood,
                zipCode: data.zip_code,
                placeId: data.place_id,
                imageUrl: data.image_url,
                massSchedule: data.mass_schedule || [],
                confessionSchedule: data.confession_schedule || [],
                officeHours: data.office_hours || []
            };

            if (isNew) {
                setParishes(prev => [mapped, ...prev]);
            } else {
                setParishes(prev => prev.map(p => p.id === mapped.id ? mapped : p));
            }
            setIsFormOpen(false);
            setEditingParish({});
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Tem certeza? Isso apagará todas as Comunidades e Eventos vinculados.')) {
            setActionId(id);
            try {
                await adminApiService.delete('parishes', id);
                setParishes(prev => prev.filter(p => p.id !== id));
            } catch (err: any) {
                alert(err.message);
            } finally {
                setActionId(null);
            }
        }
    };

    const filteredDios = useMemo(() => 
        dioceses.filter(d => d.archdioceseId === selArchId).sort((a,b) => a.name.localeCompare(b.name)), 
    [dioceses, selArchId]);

    const inputClass = "w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none";
    const labelClass = "block text-[10px] font-black text-slate-500 uppercase mb-1 ml-1 tracking-wider";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Gestão de Paróquias</h1>
                    <p className="text-sm text-slate-500">Sedes territoriais, endereços e horários.</p>
                </div>
                {!isFormOpen && (
                    <button onClick={handleNew} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg hover:bg-primary-700 active:scale-95 transition-all">
                        <PlusCircle size={18} /> Nova Paróquia
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-8 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingParish.id ? 'Editar Paróquia Completa' : 'Novo Cadastro Completo'}
                        </h2>
                        <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
                    </div>
                    
                    <form onSubmit={handleSave} className="space-y-8">
                        {/* 1. HIERARQUIA */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Arquidiocese</label>
                                <select value={selArchId} onChange={e => { setSelArchId(e.target.value); setSelDioId(''); }} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {archdioceses.sort((a,b)=>a.name.localeCompare(b.name)).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Diocese*</label>
                                <select required value={selDioId} onChange={e => setSelDioId(e.target.value)} disabled={!selArchId} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* 2. LOCALIZAÇÃO GOOGLE MAPS */}
                        <div className="bg-primary-50 p-6 rounded-2xl border border-primary-100">
                            <label className={labelClass}>Buscar no Google Maps (Preenche Auto)</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" size={18} />
                                {isLoaded ? (
                                    <Autocomplete onLoad={ac => setAutocomplete(ac)} onPlaceChanged={onPlaceChanged}>
                                        <input type="text" className={`${inputClass} pl-10`} placeholder="Digite o nome da paróquia ou endereço..." />
                                    </Autocomplete>
                                ) : <div className="text-sm text-slate-400 p-2">Carregando mapa...</div>}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Nome Oficial*</label>
                                    <input required value={editingParish.name || ''} onChange={e => setEditingParish({...editingParish, name: e.target.value})} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Bairro</label>
                                    <input value={editingParish.neighborhood || ''} onChange={e => setEditingParish({...editingParish, neighborhood: e.target.value})} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>CEP</label>
                                    <input value={editingParish.zipCode || ''} onChange={e => setEditingParish({...editingParish, zipCode: e.target.value})} className={inputClass} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className={labelClass}>Cidade</label>
                                    <input required value={editingParish.city || ''} onChange={e => setEditingParish({...editingParish, city: e.target.value})} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Estado</label>
                                    <input required maxLength={2} value={editingParish.state || ''} onChange={e => setEditingParish({...editingParish, state: e.target.value.toUpperCase()})} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Coord (Lat/Lng)</label>
                                    <div className="text-xs font-mono bg-white border border-slate-300 rounded-xl px-2 py-2.5 text-slate-500 truncate">
                                        {editingParish.lat ? `${editingParish.lat?.toFixed(5)}, ${editingParish.lng?.toFixed(5)}` : 'Não definido'}
                                    </div>
                                </div>
                                <div className="md:col-span-4">
                                    <label className={labelClass}>Endereço Completo*</label>
                                    <input required value={editingParish.address || ''} onChange={e => setEditingParish({...editingParish, address: e.target.value})} className={inputClass} />
                                </div>
                            </div>
                        </div>

                        {/* 3. HORÁRIOS (JSONB) */}
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                                <Clock size={16} className="text-primary-500" /> Quadro de Horários
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <ScheduleEditor 
                                    label="Missas" 
                                    schedule={editingParish.massSchedule || []} 
                                    onChange={s => setEditingParish({...editingParish, massSchedule: s})} 
                                />
                                <ScheduleEditor 
                                    label="Confissões" 
                                    schedule={editingParish.confessionSchedule || []} 
                                    onChange={s => setEditingParish({...editingParish, confessionSchedule: s})} 
                                />
                                <ScheduleEditor 
                                    label="Secretaria" 
                                    schedule={editingParish.officeHours || []} 
                                    onChange={s => setEditingParish({...editingParish, officeHours: s})} 
                                />
                            </div>
                        </div>

                        {/* 4. CONTATOS E EXTRAS */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
                            <div><label className={labelClass}>Telefone</label><input value={editingParish.phone || ''} onChange={e => setEditingParish({...editingParish, phone: e.target.value})} className={inputClass} /></div>
                            <div><label className={labelClass}>WhatsApp</label><input value={editingParish.whatsapp || ''} onChange={e => setEditingParish({...editingParish, whatsapp: e.target.value})} className={inputClass} /></div>
                            <div><label className={labelClass}>Padroeiro(a)</label><input value={editingParish.patronSaint || ''} onChange={e => setEditingParish({...editingParish, patronSaint: e.target.value})} className={inputClass} /></div>
                            <div><label className={labelClass}>Facebook</label><input value={editingParish.facebook || ''} onChange={e => setEditingParish({...editingParish, facebook: e.target.value})} className={inputClass} /></div>
                            <div><label className={labelClass}>Instagram</label><input value={editingParish.instagram || ''} onChange={e => setEditingParish({...editingParish, instagram: e.target.value})} className={inputClass} /></div>
                            <div><label className={labelClass}>URL Foto</label><input value={editingParish.imageUrl || ''} onChange={e => setEditingParish({...editingParish, imageUrl: e.target.value})} className={inputClass} /></div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-100 gap-2">
                            <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-2 rounded-xl text-slate-500 font-bold hover:bg-slate-100">Cancelar</button>
                            <button type="submit" disabled={isSaving} className="px-8 py-2 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Salvar Dados Completos
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <Search className="text-slate-400" size={18} />
                    <input type="text" placeholder="Buscar paróquia..." value={search} onChange={e => setSearch(e.target.value)} className="w-full outline-none text-sm text-slate-900 bg-transparent" />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="bg-slate-50 text-[10px] uppercase font-black tracking-widest text-slate-400">
                            <tr><th className="px-6 py-4">Paróquia</th><th className="px-6 py-4">Localização</th><th className="px-6 py-4 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedParishes.map(parish => (
                                <tr key={parish.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-bold text-slate-800">{parish.name}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1"><MapPin size={14}/> {parish.city}-{parish.state}</div>
                                        <div className="text-xs text-slate-400 mt-1">{parish.neighborhood}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center flex justify-center gap-2">
                                        <button onClick={() => handleEdit(parish)} className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white"><Edit size={16} /></button>
                                        <button onClick={() => handleDelete(parish.id)} disabled={actionId === parish.id} className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white">
                                            {actionId === parish.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageParishes;
