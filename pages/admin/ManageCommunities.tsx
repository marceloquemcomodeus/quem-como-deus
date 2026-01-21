
import React, { useState, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, Loader2, MapPin, Search, Home } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Community } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;

const ManageCommunities: React.FC = () => {
    const { communities, setCommunities, parishes, dioceses, archdioceses } = useData();
    
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingComm, setEditingComm] = useState<Partial<Community>>({});
    const [search, setSearch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    // Filtros Hierárquicos para o Formulário
    const [formArchId, setFormArchId] = useState('');
    const [formDioId, setFormDioId] = useState('');
    const [formParishId, setFormParishId] = useState('');

    const filteredCommunities = useMemo(() => {
        return communities.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
    }, [communities, search]);

    const paginatedCommunities = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredCommunities.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredCommunities, currentPage]);

    const handleEdit = (comm: Community) => {
        setEditingComm(comm);
        // Tenta reconstruir a hierarquia para os selects
        const parish = parishes.find(p => p.id === comm.parishId);
        if (parish) {
            setFormParishId(parish.id);
            const dio = dioceses.find(d => d.id === parish.dioceseId);
            if (dio) {
                setFormDioId(dio.id);
                setFormArchId(dio.archdioceseId);
            }
        }
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNew = () => {
        setEditingComm({ status: 'approved', city: '', state: '' });
        setFormArchId('');
        setFormDioId('');
        setFormParishId('');
        setIsFormOpen(true);
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingComm({});
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formParishId) { alert("Selecione a Paróquia responsável."); return; }
        
        setIsSaving(true);
        try {
            const isNew = !editingComm.id;
            const payload = {
                name: editingComm.name,
                parish_id: formParishId,
                patron_saint: editingComm.patronSaint,
                address: editingComm.address,
                city: editingComm.city,
                state: editingComm.state,
                neighborhood: editingComm.neighborhood,
                image_url: editingComm.imageUrl,
                phone: editingComm.phone,
                whatsapp: editingComm.whatsapp,
                description: editingComm.description,
                status: editingComm.status || 'approved'
            };

            const { data, error } = isNew
                ? await supabase.from('communities').insert([payload]).select().single()
                : await supabase.from('communities').update(payload).eq('id', editingComm.id).select().single();

            if (error) throw error;

            const mapped: Community = {
                ...data,
                parishId: data.parish_id,
                patronSaint: data.patron_saint,
                imageUrl: data.image_url,
                massSchedule: data.mass_schedule || []
            };

            if (isNew) {
                setCommunities(prev => [mapped, ...prev]);
            } else {
                setCommunities(prev => prev.map(c => c.id === mapped.id ? mapped : c));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Excluir esta comunidade permanentemente?')) {
            setActionId(id);
            try {
                await adminApiService.delete('communities', id);
                setCommunities(prev => prev.filter(c => c.id !== id));
            } catch (err: any) {
                alert(err.message);
            } finally {
                setActionId(null);
            }
        }
    };

    // Computed lists for dropdowns
    const availableDios = useMemo(() => dioceses.filter(d => d.archdioceseId === formArchId), [dioceses, formArchId]);
    const availableParishes = useMemo(() => parishes.filter(p => p.dioceseId === formDioId), [parishes, formDioId]);

    const inputClass = "w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none";
    const labelClass = "block text-[10px] font-black text-slate-500 uppercase mb-1 ml-1 tracking-wider";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Comunidades e Capelas</h1>
                    <p className="text-sm text-slate-500">Locais de culto subordinados a uma paróquia</p>
                </div>
                {!isFormOpen && (
                    <button onClick={handleNew} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg hover:bg-primary-700 active:scale-95 transition-all">
                        <PlusCircle size={18} /> Nova Comunidade
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-8 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingComm.id ? 'Editar Comunidade' : 'Cadastrar Comunidade'}
                        </h2>
                        <button onClick={handleCancel} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
                    </div>
                    <form onSubmit={handleSave} className="space-y-6">
                        {/* Seletor Hierárquico */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className={labelClass}>Arquidiocese</label>
                                <select value={formArchId} onChange={e => { setFormArchId(e.target.value); setFormDioId(''); setFormParishId(''); }} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {archdioceses.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Diocese</label>
                                <select disabled={!formArchId} value={formDioId} onChange={e => { setFormDioId(e.target.value); setFormParishId(''); }} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {availableDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Paróquia Mãe*</label>
                                <select required disabled={!formDioId} value={formParishId} onChange={e => setFormParishId(e.target.value)} className={`${inputClass} font-bold text-primary-700`}>
                                    <option value="">Vincular à Paróquia...</option>
                                    {availableParishes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className={labelClass}>Nome da Capela / Comunidade*</label>
                                <input required value={editingComm.name || ''} onChange={e => setEditingComm({...editingComm, name: e.target.value})} className={inputClass} placeholder="Ex: Capela Santa Luzia" />
                            </div>
                            <div>
                                <label className={labelClass}>Cidade*</label>
                                <input required value={editingComm.city || ''} onChange={e => setEditingComm({...editingComm, city: e.target.value})} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Bairro</label>
                                <input value={editingComm.neighborhood || ''} onChange={e => setEditingComm({...editingComm, neighborhood: e.target.value})} className={inputClass} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Endereço Completo*</label>
                                <input required value={editingComm.address || ''} onChange={e => setEditingComm({...editingComm, address: e.target.value})} className={inputClass} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                            <div>
                                <label className={labelClass}>Telefone</label>
                                <input value={editingComm.phone || ''} onChange={e => setEditingComm({...editingComm, phone: e.target.value})} className={inputClass} placeholder="(00) 0000-0000" />
                            </div>
                            <div>
                                <label className={labelClass}>WhatsApp</label>
                                <input value={editingComm.whatsapp || ''} onChange={e => setEditingComm({...editingComm, whatsapp: e.target.value})} className={inputClass} placeholder="(00) 90000-0000" />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Descrição / Observações</label>
                                <textarea value={editingComm.description || ''} onChange={e => setEditingComm({...editingComm, description: e.target.value})} className={`${inputClass} h-20`} placeholder="Detalhes sobre a capela..." />
                            </div>
                        </div>
                        
                        <div className="flex justify-end pt-4 border-t border-slate-100 gap-2">
                            <button type="button" onClick={handleCancel} className="px-6 py-2 rounded-xl text-slate-500 font-bold hover:bg-slate-100">Cancelar</button>
                            <button type="submit" disabled={isSaving} className="px-8 py-2 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-700 flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Salvar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <Search className="text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Buscar comunidade..." 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                        className="w-full outline-none text-sm text-slate-900 bg-transparent"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="bg-slate-50 text-[10px] uppercase font-black tracking-widest text-slate-400">
                            <tr>
                                <th className="px-6 py-4">Nome</th>
                                <th className="px-6 py-4">Vinculação</th>
                                <th className="px-6 py-4 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedCommunities.map(comm => (
                                <tr key={comm.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-bold text-slate-800">
                                        {comm.name}
                                        <div className="text-[10px] font-normal text-slate-400 mt-0.5">{comm.city} - {comm.neighborhood}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-xs">
                                            <Home size={12} className="text-primary-400"/>
                                            {parishes.find(p => p.id === comm.parishId)?.name || <span className="text-red-400">Sem Vínculo</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center flex justify-center gap-2">
                                        <button onClick={() => handleEdit(comm)} className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"><Edit size={16} /></button>
                                        <button onClick={() => handleDelete(comm.id)} disabled={actionId === comm.id} className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                                            {actionId === comm.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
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

export default ManageCommunities;
