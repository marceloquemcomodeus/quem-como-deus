
import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Cross, FileText, Shield, Sparkles, Loader2, ChevronLeft, MapPin } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const DynamicPage: React.FC = () => {
  const { staticPages, loading } = useData();
  const { slug } = useParams<{ slug: string }>();
  
  const pageData = useMemo(() => {
    return staticPages.find(p => p.slug === slug);
  }, [staticPages, slug]);

  if (loading) {
    return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-primary-600" />
            <p className="text-slate-500 font-medium font-serif italic">Preparando o conteúdo...</p>
        </div>
    );
  }

  if (!pageData) {
    return (
      <div className="text-center py-32 max-w-3xl mx-auto px-4 animate-fade-in">
        <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="text-slate-300 w-10 h-10" />
            </div>
            <h1 className="text-4xl font-serif font-bold text-slate-900">Página em Obras</h1>
            <p className="text-slate-500 mt-4 text-lg">O conteúdo solicitado ainda não está disponível ou o link foi alterado.</p>
            <Link to="/" className="mt-8 inline-flex items-center gap-2 bg-primary-600 text-white font-black uppercase text-xs tracking-widest py-4 px-10 rounded-2xl hover:bg-primary-700 shadow-xl transition-all active:scale-95">
              <ChevronLeft size={16} /> Voltar ao Início
            </Link>
        </div>
      </div>
    );
  }
  
  const isSpiritual = pageData.type === 'spiritual';

  const getIcon = () => {
    if (isSpiritual) return <Sparkles className="w-10 h-10 text-gold-400" />;
    if (slug === 'privacidade') return <Shield className="w-10 h-10 text-primary-300" />;
    return <FileText className="w-10 h-10 text-primary-300" />;
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header */}
      <header className="relative bg-primary-900 pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-gold-500/10 rounded-full blur-[100px]"></div>
        
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10 animate-fade-in">
            <div className={`mx-auto w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-2xl border ${isSpiritual ? 'bg-white/10 border-white/20' : 'bg-primary-800 border-primary-700'}`}>
                {getIcon()}
            </div>
            <span className={`text-[10px] font-black uppercase tracking-[0.3em] mb-2 block ${isSpiritual ? 'text-gold-400' : 'text-primary-300'}`}>
                Portal Quem Como Deus • {pageData.type}
            </span>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-white leading-tight drop-shadow-xl">{pageData.title}</h1>
        </div>
      </header>
      
      {/* Content Wrapper */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-16 relative z-20 animate-fade-in">
        <div className="bg-white p-8 md:p-16 rounded-[2.5rem] shadow-2xl border border-slate-200">
           <article className="prose prose-lg max-w-none prose-h2:font-serif prose-h2:text-primary-900 prose-p:text-slate-700 prose-p:leading-relaxed prose-li:text-slate-600">
             <div className="font-serif text-lg md:text-xl text-slate-700 leading-relaxed whitespace-pre-wrap">
               {pageData.content}
             </div>
          </article>
          
          <div className="mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-xs font-bold uppercase tracking-widest">
             <span>Última atualização: {new Date().toLocaleDateString('pt-BR')}</span>
             <Link to="/" className="flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors">
                <MapPin size={14}/> Explorar mais do portal
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicPage;
