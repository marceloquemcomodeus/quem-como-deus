import React from 'react';
import { Link } from 'react-router-dom';
import { BookMarked, ScrollText, Sparkles, Droplets, Globe, Building, MapPin, Newspaper, ArrowRight } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { BlogPost } from '../types';

// Define a type for category items to keep code clean
type CategoryItem = {
    name: string;
    icon: React.ReactNode;
    category: BlogPost['category'] | 'All-Noticias'; // Use a specific string for news channels
};

const formacaoCategorias: CategoryItem[] = [
    { name: 'Formação', icon: <BookMarked size={20} />, category: 'Formação' },
    { name: 'Espiritualidade', icon: <ScrollText size={20} />, category: 'Espiritualidade' },
    { name: 'Santo do Dia', icon: <Sparkles size={20} />, category: 'Santo do Dia' },
    { name: 'Juventude', icon: <Droplets size={20} />, category: 'Juventude' },
];

// Although these are different channels, they all map to the 'Notícias' category in our current data.
const noticiasCanais: CategoryItem[] = [
    { name: 'Vaticano', icon: <Globe size={20} />, category: 'All-Noticias' },
    { name: 'CNBB', icon: <Building size={20} />, category: 'All-Noticias' },
    { name: 'Notícias Locais', icon: <MapPin size={20} />, category: 'All-Noticias' },
    { name: 'Igreja no Mundo', icon: <Newspaper size={20} />, category: 'All-Noticias' },
];


const ContentDashboard: React.FC = () => {
    const { blogPosts: BLOG_POSTS } = useData();
    // Helper to count posts by category
    const countPostsByCategory = (category: CategoryItem['category']) => {
        if (category === 'All-Noticias') {
            return BLOG_POSTS.filter(p => p.category === 'Notícias').length;
        }
        return BLOG_POSTS.filter(p => p.category === category).length;
    };

    return (
        <section className="bg-slate-50 p-6 rounded-xl border border-slate-200 mt-12">
            <h2 className="text-3xl font-serif font-bold text-slate-800 pb-3 mb-6 border-b-2 border-slate-200">
                Explore Nosso Acervo
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                {/* Trilha de Formação */}
                <div>
                    <h3 className="font-bold text-lg text-primary-900 mb-4">Trilhas de Formação</h3>
                    <div className="space-y-3">
                        {formacaoCategorias.map(item => (
                            <Link key={item.name} to={`/conteudo?cat=${item.category}`} className="group flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 hover:border-primary-300 hover:shadow-sm transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="text-primary-600">{item.icon}</div>
                                    <span className="font-semibold text-slate-800">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{countPostsByCategory(item.category)}</span>
                                    <ArrowRight size={16} className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        ))}
                    </div>
                    <Link to="/conteudo?type=formacao" className="mt-4 text-sm font-bold text-primary-600 hover:underline inline-block">
                        Ver todas as formações &rarr;
                    </Link>
                </div>

                {/* Canais de Notícias */}
                <div>
                    <h3 className="font-bold text-lg text-primary-900 mb-4">Canais de Notícias</h3>
                    <div className="space-y-3">
                        {noticiasCanais.map(item => (
                            <Link key={item.name} to={`/conteudo?cat=Notícias`} className="group flex items-center justify-between p-4 bg-white rounded-lg border border-slate-200 hover:border-primary-300 hover:shadow-sm transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="text-primary-600">{item.icon}</div>
                                    <span className="font-semibold text-slate-800">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{countPostsByCategory(item.category)}</span>
                                     <ArrowRight size={16} className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </Link>
                        ))}
                    </div>
                     <Link to="/conteudo?type=noticias" className="mt-4 text-sm font-bold text-primary-600 hover:underline inline-block">
                        Ver todas as notícias &rarr;
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default ContentDashboard;