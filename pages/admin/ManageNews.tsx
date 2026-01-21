
import React, { useState, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Loader2, Save, CheckCircle, Star, ChevronLeft, ChevronRight, Newspaper, FileText, Image as ImageIcon, Layout as LayoutIcon } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { BlogPost } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;

const ManageNews: React.FC = () => {
    const { blogPosts, setBlogPosts } = useData();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPost, setEditingPost] = useState<Partial<BlogPost>>({ category: 'Notícias', date: new Date().toISOString() });
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    const paginatedPosts = useMemo(() => blogPosts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [blogPosts, currentPage]);
    
    const handleEdit = (post: BlogPost) => {
        setEditingPost(post);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingPost({ category: 'Notícias', date: new Date().toISOString() });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const isNew = !editingPost.id;
            
            const payload = {
                title: editingPost.title,
                excerpt: editingPost.excerpt,
                author: editingPost.author,
                category: editingPost.category,
                content: editingPost.content,
                image_url: editingPost.imageUrl,
                is_featured: editingPost.isFeatured || false,
                is_banner_featured: editingPost.isBannerFeatured || false
            };

            const { data, error } = isNew
                ? await supabase.from('blog_posts').insert([payload]).select().single()
                : await supabase.from('blog_posts').update(payload).eq('id', editingPost.id).select().single();

            if (error) throw error;

            const mappedBack: BlogPost = {
                id: data.id,
                title: data.title,
                excerpt: data.excerpt,
                author: data.author,
                category: data.category,
                content: data.content,
                imageUrl: data.image_url,
                isFeatured: data.is_featured,
                isBannerFeatured: data.is_banner_featured,
                date: data.created_at
            };

            if (isNew) {
                setBlogPosts(prev => [mappedBack, ...prev]);
            } else {
                setBlogPosts(prev => prev.map(p => p.id === mappedBack.id ? mappedBack : p));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Deseja realmente apagar esta publicação?')) {
            setActionId(id);
            try {
                // EXCLUSÃO VIA SERVIDOR (BYPASS RLS)
                await adminApiService.delete('blog_posts', id);
                setBlogPosts(prev => prev.filter(p => p.id !== id));
            } catch (err: any) {
                alert(`Erro Crítico na Exclusão: ${err.message}`);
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
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Conteúdo e Formação</h1>
                    <p className="text-sm text-slate-500">Gestão de Notícias, Artigos e Bio de Santos</p>
                </div>
                {!isFormOpen && (
                    <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs shadow-lg hover:bg-primary-700 transition-all">
                        <PlusCircle size={18} /> Novo Artigo
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-10 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                           <FileText className="text-primary-600" /> {editingPost.id ? 'Editar Publicação' : 'Criar Novo Conteúdo'}
                        </h2>
                        <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={24}/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className={labelBase}>Título do Artigo*</label>
                                <input required value={editingPost.title} onChange={e => setEditingPost({...editingPost, title: e.target.value})} className={inputBase} placeholder="Ex: O Significado da Quaresma" />
                            </div>
                            <div>
                                <label className={labelBase}>Categoria*</label>
                                <select value={editingPost.category} onChange={e => setEditingPost({...editingPost, category: e.target.value as any})} className={inputBase}>
                                    <option>Notícias</option><option>Formação</option><option>Espiritualidade</option><option>Santo do Dia</option><option>Juventude</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Autor*</label>
                                <input required value={editingPost.author} onChange={e => setEditingPost({...editingPost, author: e.target.value})} className={inputBase} placeholder="Nome do Autor ou Redação" />
                            </div>
                        </div>

                        <div>
                            <label className={labelBase}>Resumo (Excerpt)*</label>
                            <textarea required value={editingPost.excerpt} onChange={e => setEditingPost({...editingPost, excerpt: e.target.value})} rows={2} className={inputBase} placeholder="Uma breve descrição para a listagem..." />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className={labelBase}>URL da Imagem de Destaque</label>
                                <div className="flex gap-2">
                                    <input value={editingPost.imageUrl} onChange={e => setEditingPost({...editingPost, imageUrl: e.target.value})} className={inputBase} placeholder="https://..." />
                                    <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex-shrink-0 shadow-inner">
                                        {editingPost.imageUrl && <img src={editingPost.imageUrl} className="w-full h-full object-cover" />}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <label className="flex items-center gap-3 cursor-pointer group bg-slate-50 p-2.5 rounded-xl border border-slate-200 w-full transition-colors hover:bg-slate-100">
                                    <input type="checkbox" checked={editingPost.isFeatured} onChange={e => setEditingPost({...editingPost, isFeatured: e.target.checked})} className="w-5 h-5 text-primary-600 rounded bg-white shadow-sm" />
                                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-tighter">Destaque na Home</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group bg-gold-50/50 p-2.5 rounded-xl border border-gold-100 w-full transition-colors hover:bg-gold-50">
                                    <input type="checkbox" checked={editingPost.isBannerFeatured} onChange={e => setEditingPost({...editingPost, isBannerFeatured: e.target.checked})} className="w-5 h-5 text-gold-600 rounded bg-white shadow-sm" />
                                    <span className="text-[10px] font-black uppercase text-gold-600 tracking-tighter">Destaque no Banner</span>
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className={labelBase}>Conteúdo Completo (HTML/Markdown permitido)*</label>
                            <textarea required value={editingPost.content} onChange={e => setEditingPost({...editingPost, content: e.target.value})} rows={12} className={`${inputBase} font-serif text-lg leading-relaxed`} placeholder="Escreva o artigo aqui..." />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                            <button type="button" onClick={handleCancel} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancelar</button>
                            <button type="submit" disabled={isSaving} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18}/>}
                                {editingPost.id ? 'Salvar Publicação' : 'Publicar Agora'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-[10px] text-slate-400 font-black tracking-widest uppercase bg-slate-50/50 border-b border-slate-100">
                            <tr><th className="px-6 py-5">Conteúdo</th><th className="px-6 py-5">Categoria</th><th className="px-6 py-5 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedPosts.map(post => (
                                <tr key={post.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4 font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                                        <div className="flex items-center gap-2">
                                            {post.isFeatured && <Star size={14} className="text-gold-500 fill-current" />}
                                            {post.title}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4"><span className="text-[10px] font-black uppercase text-primary-600 bg-primary-50 px-2 py-1 rounded">{post.category}</span></td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(post)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`}><Edit size={18} /></button>
                                            <button 
                                                disabled={actionId === post.id}
                                                onClick={() => handleDelete(post.id)} 
                                                className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
                                            >
                                                {actionId === post.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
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

export default ManageNews;
