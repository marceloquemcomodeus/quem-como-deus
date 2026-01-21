
import React, { useState, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, Loader2, MapPin, Search, Shield } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { EcclesialLocation, EcclesialType } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;
const ECCLESIAL_TYPES: EcclesialType[] = ['Santuário', 'Mosteiro', 'Seminário', 'Cúria', 'Catedral', 'Reitoria', 'Basílica'];

const ManageEcclesial: React.FC = () => {
    const { ecclesialLocations, setEcclesialLocations, dioceses, archdioceses } = useData();
    
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingLoc, setEditingLoc] = useState<Partial<EcclesialLocation>>({});
    const [search, setSearch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    // Filtros Hierárquicos
    const [formArchId, setFormArchId] = useState('');
    const [formDioId, setFormDioId] = useState('');

    const filteredLocs = useMemo(() => {
        return ecclesialLocations.filter(l => l.name.toLowerCase().includes(search.toLowerCase()));
    }, [ecclesialLocations, search]);

    const paginatedLocs = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredLocs.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredLocs, currentPage]);

    const handleEdit = (loc: EcclesialLocation) => {
        setEditingLoc(loc);
        const dio = dioceses.find(d => d.id === loc.dioceseId);
        if (dio) {
            setFormDioId(dio.id);
            setFormArchId(dio.archdioceseId);
        }
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleNew = () => {
        setEditingLoc({ status: 'approved', type: 'Santuário' });
        setFormArchId('');
        setFormDioId('');
        setIsFormOpen(true);
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingLoc({});
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formDioId) { alert("Selecione a Diocese."); return; }
        
        setIsSaving(true);
        try {
            const isNew = !editingLoc.id;
            const payload = {
                name: editingLoc.name,
                type: editingLoc.type,
                diocese_id: formDioId,
                address: editingLoc.address,
                city: editingLoc.city,
                state: editingLoc.state,
                image_url: editingLoc.imageUrl,
                website: editingLoc.website,
                description: editingLoc.description,
                status: editingLoc.status || 'approved'
            };

            const { data, error } = isNew
                ? await supabase.from('ecclesial_locations').insert([payload]).select().single()
                : await supabase.from('ecclesial_locations').update(payload).eq('id', editingLoc.id).select().single();

            if (error) throw error;

            const mapped: EcclesialLocation = {
                ...data,
                dioceseId: data.diocese_id,
                imageUrl: data.image_url,
                massSchedule: data.mass_schedule || [],
                confessionSchedule: data.confession_schedule || []
            };

            if (isNew) {
                setEcclesialLocations(prev => [mapped, ...prev]);
            } else {
                setEcclesialLocations(prev => prev.map(l => l.id === mapped.id ? mapped : l));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Excluir este local eclesial?')) {
            setActionId(id);
            try {
                await adminApiService.delete('ecclesial_locations', id);
                setEcclesialLocations(prev => prev.filter(l => l.id !== id));
            } catch (err: any) {
                alert(err.message);
            } finally {
                setActionId(null);
            }
        }
    };

    // Computed lists
    const availableDios = useMemo(() => dioceses.filter(d => d.archdioceseId === formArchId), [dioceses, formArchId]);

    const inputClass = "w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none";
    const labelClass = "block text-[10px] font-black text-slate-500 uppercase mb-1 ml-1 tracking-wider";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Locais Eclesiais Especiais</h1>
                    <p className="text-sm text-slate-500">Santuários, Seminários, Cúrias e Mosteiros</p>
                </div>
                {!isFormOpen && (
                    <button onClick={handleNew} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-lg hover:bg-primary-700 active:scale-95 transition-all">
                        <PlusCircle size={18} /> Novo Local
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-8 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingLoc.id ? 'Editar Local' : 'Novo Local Eclesial'}
                        </h2>
                        <button onClick={handleCancel} className="text-slate-400 hover:text-red-500"><X size={24}/></button>
                    </div>
                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Arquidiocese</label>
                                <select value={formArchId} onChange={e => { setFormArchId(e.target.value); setFormDioId(''); }} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {archdioceses.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Diocese*</label>
                                <select required disabled={!formArchId} value={formDioId} onChange={e => setFormDioId(e.target.value)} className={inputClass}>
                                    <option value="">Selecione...</option>
                                    {availableDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className={labelClass}>Nome Oficial*</label>
                                <input required value={editingLoc.name || ''} onChange={e => setEditingLoc({...editingLoc, name: e.target.value})} className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Tipo de Instituição*</label>
                                <select required value={editingLoc.type} onChange={e => setEditingLoc({...editingLoc, type: e.target.value as EcclesialType})} className={inputClass}>
                                    {ECCLESIAL_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Cidade*</label>
                                <input required value={editingLoc.city || ''} onChange={e => setEditingLoc({...editingLoc, city: e.target.value})} className={inputClass} />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Endereço Completo</label>
                                <input value={editingLoc.address || ''} onChange={e => setEditingLoc({...editingLoc, address: e.target.value})} className={inputClass} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                            <div>
                                <label className={labelClass}>Website</label>
                                <input value={editingLoc.website || ''} onChange={e => setEditingLoc({...editingLoc, website: e.target.value})} className={inputClass} placeholder="https://..." />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Descrição / História</label>
                                <textarea value={editingLoc.description || ''} onChange={e => setEditingLoc({...editingLoc, description: e.target.value})} className={`${inputClass} h-24`} placeholder="Detalhes sobre este local..." />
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
                        placeholder="Buscar local..." 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                        className="w-full outline-none text-sm text-slate-900 bg-transparent"
                    />
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="bg-slate-50 text-[10px] uppercase font-black tracking-widest text-slate-400">
                            <tr>
                                <th className="px-6 py-4">Nome e Tipo</th>
                                <th className="px-6 py-4">Diocese</th>
                                <th className="px-6 py-4 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedLocs.map(loc => (
                                <tr key={loc.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-bold text-slate-800">
                                        {loc.name}
                                        <div className="text-[10px] font-black uppercase text-primary-600 bg-primary-50 px-2 py-0.5 rounded w-fit mt-1">{loc.type}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-xs">
                                            <Shield size={12} className="text-slate-400"/>
                                            {dioceses.find(d => d.id === loc.dioceseId)?.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center flex justify-center gap-2">
                                        <button onClick={() => handleEdit(loc)} className="p-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"><Edit size={16} /></button>
                                        <button onClick={() => handleDelete(loc.id)} disabled={actionId === loc.id} className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                                            {actionId === loc.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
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

export default ManageEcclesial;
