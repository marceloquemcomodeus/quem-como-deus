
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, X, Save, CheckCircle, Loader2, ChevronLeft, ChevronRight, User, Globe, Facebook, Instagram, Phone, Info, Mail, Church } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Cleric, ClericRole } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const emptyCleric: Omit<Cleric, 'id'> = {
    name: '', title: 'Pe.', role: 'Padre', dioceseId: '', parishId: '', avatar: '', bio: '', ordinationDate: '', birthday: '', facebook: '', instagram: '', website: ''
};

const ITEMS_PER_PAGE = 20;

const ManageClergy: React.FC = () => {
    const { clergy, setClergy, dioceses: DIOCESES, allChurchLocations: CHURCH_LOCATIONS } = useData();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCleric, setEditingCleric] = useState<Partial<Cleric>>(emptyCleric);
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    const paginatedClergy = useMemo(() => clergy.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [clergy, currentPage]);
    
    const handleEdit = (cleric: Cleric) => {
        setEditingCleric(cleric);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingCleric(emptyCleric);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const isNew = !editingCleric.id;
            const payload = {
                name: editingCleric.name,
                title: editingCleric.title,
                role: editingCleric.role,
                diocese_id: editingCleric.dioceseId,
                parish_id: editingCleric.parishId || null,
                avatar: editingCleric.avatar,
                bio: editingCleric.bio,
                ordination_date: editingCleric.ordinationDate,
                birthday: editingCleric.birthday,
                facebook: editingCleric.facebook,
                instagram: editingCleric.instagram,
                website: editingCleric.website
            };

            const { data, error } = isNew
                ? await supabase.from('clergy').insert([payload]).select().single()
                : await supabase.from('clergy').update(payload).eq('id', editingCleric.id).select().single();

            if (error) throw error;

            const mapped: Cleric = {
                id: data.id,
                name: data.name,
                title: data.title,
                role: data.role,
                dioceseId: data.diocese_id,
                parishId: data.parish_id,
                avatar: data.avatar,
                bio: data.bio,
                ordinationDate: data.ordination_date,
                birthday: data.birthday,
                facebook: data.facebook,
                instagram: data.instagram,
                website: data.website
            };

            if (isNew) {
                setClergy(prev => [mapped, ...prev]);
            } else {
                setClergy(prev => prev.map(c => c.id === mapped.id ? mapped : c));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Deseja realmente remover este clérigo permanentemente?')) {
            setActionId(id);
            try {
                // EXCLUSÃO VIA SERVIDOR (BYPASS RLS)
                await adminApiService.delete('clergy', id);
                
                setClergy(prev => prev.filter(c => c.id !== id));
            } catch (err: any) {
                alert(`Erro ao excluir: ${err.message}`);
            } finally {
                setActionId(null);
            }
        }
    };

    const inputBase = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none shadow-sm";
    const labelBase = "block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider";
    const buttonBase = "p-2 rounded-lg transition-all active:scale-90 disabled:opacity-30";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Catálogo do Clero</h1>
                    <p className="text-sm text-slate-500">Gestão de Bispos, Padres e Diáconos</p>
                </div>
                {!isFormOpen && (
                    <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs shadow-lg hover:bg-primary-700 transition-all active:scale-95">
                        <PlusCircle size={18} /> Novo Membro
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-10 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                           <User className="text-primary-600" /> {editingCleric.id ? 'Editar Perfil Eclesiástico' : 'Cadastrar Novo Membro'}
                        </h2>
                        <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={24}/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <label className={labelBase}>Nome Completo*</label>
                                <input required value={editingCleric.name} onChange={e => setEditingCleric({...editingCleric, name: e.target.value})} className={inputBase} />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                            <button type="button" onClick={handleCancel} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Descartar</button>
                            <button type="submit" disabled={isSaving} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18}/>}
                                Salvar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-[10px] text-slate-400 font-black tracking-widest uppercase bg-slate-50/50 border-b border-slate-100">
                            <tr><th className="px-6 py-5">Clérigo</th><th className="px-6 py-5 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedClergy.map(c => (
                                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <img src={c.avatar || 'https://picsum.photos/100/100?random=cleric'} alt={c.name} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="font-bold text-slate-900 leading-none">{c.title} {c.name}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{c.role}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(c)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`}><Edit size={18} /></button>
                                            <button 
                                                disabled={actionId === c.id}
                                                onClick={() => handleDelete(c.id)} 
                                                className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
                                            >
                                                {actionId === c.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                                            </button>
                                        </div>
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

export default ManageClergy;
