
import React, { useState, useMemo } from 'react';
import { FileEdit, Eye, Save, X, Loader2, CheckCircle, FileText, Shield, Sparkles, ChevronRight, Globe } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { StaticPage } from '../../types';
import { supabase } from '../../services/supabaseClient';

const ManageStaticPages: React.FC = () => {
    const { staticPages, setStaticPages } = useData();
    const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
    const [currentTitle, setCurrentTitle] = useState('');
    const [currentContent, setCurrentContent] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    // Filtra para não exibir páginas que possuem gestão própria (Santo e Liturgia)
    const filteredPages = useMemo(() => {
        const internalSlugs = ['santo-do-dia', 'liturgia', 'liturgia-diaria'];
        return staticPages.filter(p => !internalSlugs.includes(p.slug));
    }, [staticPages]);

    const handleEdit = (page: StaticPage) => {
        setSelectedSlug(page.slug);
        setCurrentTitle(page.title);
        setCurrentContent(page.content);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setSelectedSlug(null);
    };

    const handleSave = async () => {
        if (!selectedSlug) return;
        setIsSaving(true);
        
        try {
            const pageToUpdate = staticPages.find(p => p.slug === selectedSlug);
            if (!pageToUpdate) throw new Error("Página não encontrada");

            const payload = {
                slug: selectedSlug,
                title: currentTitle,
                content: currentContent,
                type: pageToUpdate.type
            };

            const { data, error } = await supabase
                .from('static_pages')
                .upsert(payload)
                .select()
                .single();

            if (error) throw error;

            setStaticPages(prev => prev.map(p => p.slug === selectedSlug ? data : p));
            
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                setSelectedSlug(null);
            }, 1500);

        } catch (error: any) {
            alert(`Erro ao salvar: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const selectedPage = staticPages.find(p => p.slug === selectedSlug);

    const getIcon = (type: string) => {
        return type === 'spiritual' ? <Sparkles className="text-gold-500" /> : <Shield className="text-primary-500" />;
    };

    if (selectedPage) {
        return (
            <div className="animate-fade-in pb-12">
                <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
                    <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-1">Editor de Conteúdo Dinâmico</p>
                        <h1 className="text-3xl font-serif font-bold text-slate-800">Editando: <span className="text-primary-600">{currentTitle}</span></h1>
                    </div>
                    <button onClick={handleCancel} className="flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-2.5 rounded-xl font-bold shadow-sm hover:bg-slate-200 transition-all active:scale-95">
                        <X size={18} /> Cancelar Edição
                    </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-2 ml-1">Título da Página</label>
                                <input 
                                    type="text" 
                                    value={currentTitle} 
                                    onChange={e => setCurrentTitle(e.target.value)} 
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-lg font-bold focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all" 
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-black text-slate-500 uppercase mb-2 ml-1">Corpo do Texto (HTML / Markdown)</label>
                                <textarea 
                                    value={currentContent} 
                                    onChange={e => setCurrentContent(e.target.value)} 
                                    rows={18} 
                                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition-all font-mono leading-relaxed"
                                    placeholder="Escreva aqui o conteúdo da página..."
                                ></textarea>
                            </div>
                            <div className="flex justify-end pt-4 border-t border-slate-100">
                                <button 
                                    onClick={handleSave} 
                                    disabled={isSaving || showSuccess} 
                                    className="flex items-center justify-center gap-3 bg-primary-600 text-white px-10 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all w-full md:w-auto disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : showSuccess ? <CheckCircle size={18} /> : <Save size={18} />}
                                    {isSaving ? 'Processando...' : showSuccess ? 'Publicado!' : 'Salvar e Publicar Alterações'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 overflow-hidden flex flex-col">
                         <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Eye size={16} className="text-slate-400" />
                                <h3 className="text-xs font-black uppercase text-slate-500 tracking-widest">Visualização ao Vivo</h3>
                            </div>
                            <div className="bg-slate-100 px-2 py-1 rounded text-[10px] font-mono text-slate-400">/p/{selectedSlug}</div>
                        </div>
                        <div className="p-8 overflow-y-auto max-h-[650px] custom-scrollbar bg-white m-4 rounded-2xl shadow-inner border border-slate-100">
                            <article className="prose prose-sm max-w-none">
                                <h1 className="font-serif text-3xl text-primary-900 mb-6">{currentTitle}</h1>
                                <div className="font-serif text-slate-700 text-base leading-relaxed whitespace-pre-wrap">
                                    {currentContent || "Nenhum conteúdo definido..."}
                                </div>
                            </article>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gerenciar Páginas Estáticas</h1>
                <p className="text-slate-500 mt-1">Edite o conteúdo das páginas institucionais e informativas do portal.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPages.length > 0 ? filteredPages.map((page) => (
                    <button 
                        key={page.slug} 
                        onClick={() => handleEdit(page)}
                        className="group bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-primary-400 hover:shadow-xl transition-all text-left flex flex-col h-full"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-4 group-hover:bg-primary-50 transition-colors">
                            {getIcon(page.type)}
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-primary-700 transition-colors">{page.title}</h3>
                        <p className="text-xs text-slate-400 font-mono mb-4 flex-grow">/p/{page.slug}</p>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${page.type === 'spiritual' ? 'bg-gold-50 text-gold-700' : 'bg-blue-50 text-blue-700'}`}>
                                {page.type}
                            </span>
                            <div className="flex items-center gap-1 text-primary-600 font-bold text-xs">
                                Editar <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                            </div>
                        </div>
                    </button>
                )) : (
                    <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                         <Loader2 className="w-10 h-10 animate-spin text-slate-300 mx-auto mb-4" />
                         <p className="text-slate-500 font-medium">Carregando páginas...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageStaticPages;
