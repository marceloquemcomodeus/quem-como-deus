
import React, { useState, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, CheckCircle, Loader2, ChevronLeft, ChevronRight, Image as ImageIcon, Link as LinkIcon, Calendar } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Banner } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;

const ManageBanners: React.FC = () => {
    const { banners, setBanners, events: EVENTS } = useData();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Partial<Banner>>({ type: 'manual' });
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    const paginatedBanners = useMemo(() => banners.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [banners, currentPage]);
    
    const handleEdit = (banner: Banner) => {
        setEditingBanner(banner);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingBanner({ type: 'manual' });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const isNew = !editingBanner.id;
            const payload = {
                title: editingBanner.title,
                subtitle: editingBanner.subtitle,
                image_url: editingBanner.imageUrl,
                type: editingBanner.type,
                cta_text: editingBanner.ctaText,
                link: editingBanner.link,
                event_id: editingBanner.eventId
            };

            const { data, error } = isNew
                ? await supabase.from('banners').insert([payload]).select().single()
                : await supabase.from('banners').update(payload).eq('id', editingBanner.id).select().single();

            if (error) throw error;

            const mapped: Banner = {
                id: data.id,
                title: data.title,
                subtitle: data.subtitle,
                imageUrl: data.image_url,
                type: data.type,
                ctaText: data.cta_text,
                link: data.link,
                eventId: data.event_id
            };

            if (isNew) {
                setBanners(prev => [mapped, ...prev]);
            } else {
                setBanners(prev => prev.map(b => b.id === mapped.id ? mapped : b));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Confirmar exclusão permanente do banner?')) {
            setActionId(id);
            try {
                // EXCLUSÃO VIA SERVIDOR (BYPASS RLS)
                await adminApiService.delete('banners', id);
                
                // Sincroniza UI localmente após sucesso no servidor
                setBanners(prev => prev.filter(b => b.id !== id));
            } catch (err: any) {
                alert(`Erro Crítico na Exclusão: ${err.message}`);
            } finally {
                setActionId(null);
            }
        }
    };

    const buttonBase = "p-2 rounded-lg transition-all active:scale-90 disabled:opacity-30";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Banners da Home</h1>
                    <p className="text-sm text-slate-500">Gestão do carrossel de destaques principal</p>
                </div>
                {!isFormOpen && (
                    <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs shadow-lg hover:bg-primary-700 transition-all active:scale-95">
                        <PlusCircle size={18} /> Novo Banner
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-10 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                           <ImageIcon className="text-primary-600" /> {editingBanner.id ? 'Editar Banner' : 'Criar Novo Destaque'}
                        </h2>
                        <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={24}/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider">Título Principal*</label>
                                <input required value={editingBanner.title} onChange={e => setEditingBanner({...editingBanner, title: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 transition-all outline-none" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider">Tipo*</label>
                                <select value={editingBanner.type} onChange={e => setEditingBanner({...editingBanner, type: e.target.value as any})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900">
                                    <option value="manual">Livre</option>
                                    <option value="event">Evento</option>
                                    <option value="external">Externo</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider">Subtítulo*</label>
                            <input required value={editingBanner.subtitle} onChange={e => setEditingBanner({...editingBanner, subtitle: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider">URL Imagem*</label>
                                <input required value={editingBanner.imageUrl} onChange={e => setEditingBanner({...editingBanner, imageUrl: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider">CTA Texto</label>
                                <input value={editingBanner.ctaText} onChange={e => setEditingBanner({...editingBanner, ctaText: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900" />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                            <button type="button" onClick={handleCancel} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Descartar</button>
                            <button type="submit" disabled={isSaving} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs shadow-xl hover:bg-primary-700 transition-all flex items-center gap-2">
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
                            <tr><th className="px-6 py-5">Visualização</th><th className="px-6 py-5">Identificação</th><th className="px-6 py-5 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedBanners.map(banner => (
                                <tr key={banner.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="w-28 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                                            <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900 leading-tight">{banner.title}</div>
                                        <div className="text-[9px] font-black uppercase text-slate-400 mt-1">{banner.type}</div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(banner)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`}><Edit size={18} /></button>
                                            <button 
                                                disabled={actionId === banner.id}
                                                onClick={() => handleDelete(banner.id)} 
                                                className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
                                            >
                                                {actionId === banner.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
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

export default ManageBanners;
