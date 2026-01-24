
import React, { useState, useMemo } from 'react';
import { ChevronRight, Sun, BookOpen, Navigation, Book, Music, Scroll, X, Loader2, Sparkles, Heart, Bookmark, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { useData } from '../contexts/DataContext';
import BannerCarousel from '../components/EventRankingSection';
import NearbySearch from '../components/NearbySearch';
import EventRankingDashboard from '../components/EventRankingDashboard';
import SearchHero from '../components/SearchHero';
import { ChurchLocation } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const formatDateKey = (date: Date): string => {
    // IMPORTANTE: Extrair partes da data LOCAL para evitar que o UTC mude o dia à noite (ISO String)
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const Home: React.FC = () => {
  const { 
    events: EVENTS, 
    blogPosts: BLOG_POSTS, 
    churchLocations: CHURCH_LOCATIONS,
    saintsOfTheDay: SAINTS,
    dailyLiturgies: LITURGIAS,
    loading: DATA_LOADING
  } = useData();

  // Chave de hoje baseada no fuso local do navegador
  const todayDate = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatDateKey(todayDate), [todayDate]);
  
  // Real Santo do Dia - Busca no estado global com a chave local
  const currentSaint = useMemo(() => {
    const dayData = SAINTS.find(s => s.date === todayKey);
    return dayData?.saints?.[0];
  }, [SAINTS, todayKey]);

  // Real Liturgia (Evangelho) - Busca no estado global com a chave local
  const currentLiturgy = useMemo(() => {
    return LITURGIAS.find(l => l.date === todayKey);
  }, [LITURGIAS, todayKey]);

  // Formatação da Data Litúrgica (Ex: 20/01/26 - Terça-feira)
  const formattedLiturgyDate = useMemo(() => {
    const dateStr = todayDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
    const weekDay = todayDate.toLocaleDateString('pt-BR', { weekday: 'long' });
    const weekDayCap = weekDay.charAt(0).toUpperCase() + weekDay.slice(1);
    return `${dateStr} - ${weekDayCap}`;
  }, [todayDate]);

  const upcomingEvents = useMemo(() => EVENTS.slice(0, 4), [EVENTS]);
  const [searchResults, setSearchResults] = useState<ChurchLocation[]>([]);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'searching' | 'success' | 'no_results'>('idle');

  const handleSearch = (query: string, parish: ChurchLocation | null) => {
    setSearchStatus('searching');
    setTimeout(() => {
        let results: ChurchLocation[] = [];
        if (query) {
            const lowerQuery = query.toLowerCase();
            results = CHURCH_LOCATIONS.filter(loc =>
                loc.name.toLowerCase().includes(lowerQuery) ||
                loc.city.toLowerCase().includes(lowerQuery) ||
                loc.address.toLowerCase().includes(lowerQuery)
            );
        } else if (parish) {
            results = [parish];
        }
        setSearchResults(results);
        setSearchStatus(results.length > 0 ? 'success' : 'no_results');
    }, 500);
  };
  
  const clearSearch = () => {
      setSearchStatus('idle');
      setSearchResults([]);
  };

  const liturgicalColors: Record<string, string> = {
      'Verde': 'bg-green-600',
      'Branco': 'bg-yellow-500',
      'Vermelho': 'bg-red-600',
      'Roxo': 'bg-purple-700',
      'Rosa': 'bg-pink-500',
      'Preto': 'bg-slate-800'
  };

  return (
    <div className="space-y-12 pb-12 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative bg-primary-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-gold-500 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-64 h-64 bg-primary-500 rounded-full blur-3xl opacity-20"></div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-white drop-shadow-md">
            Encontre o Sagrado perto de você
          </h1>
          <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Missas, confissões, grupos de oração e eventos na sua região. 
          </p>
          <SearchHero onSearch={handleSearch} status={searchStatus} />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 -mt-10 relative z-20">

        {/* Search Results */}
        <AnimatePresence>
            {searchStatus !== 'idle' && (
                <motion.section initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-serif font-bold text-slate-800">Resultados da Busca</h2>
                        <button onClick={clearSearch} className="flex items-center gap-1 text-sm text-slate-500 hover:text-red-600 transition-colors">
                            <X size={14} /> Limpar
                        </button>
                    </div>
                    {searchStatus === 'searching' && (
                        <div className="flex items-center justify-center p-8 gap-3 text-slate-500 font-medium italic"><Loader2 className="animate-spin text-primary-500" /> Consultando base territorial...</div>
                    )}
                    {searchStatus === 'no_results' && (
                        <div className="text-center p-8 text-slate-500 font-medium italic">Nenhuma paróquia ou localidade encontrada para esta busca.</div>
                    )}
                    {searchStatus === 'success' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {searchResults.map(loc => (
                                <Link key={loc.id} to={`/comunidades/${loc.id}`} className="group p-4 bg-slate-50 rounded-xl hover:bg-white border border-slate-200 hover:border-primary-400 hover:shadow-lg transition-all">
                                    <h3 className="font-bold text-primary-900 group-hover:text-primary-700">{loc.name}</h3>
                                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{loc.address}</p>
                                </Link>
                            ))}
                        </div>
                    )}
                </motion.section>
            )}
        </AnimatePresence>
        
        {/* Banner Carousel & Sidebar Cards */}
        <section>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <div className="md:col-span-2 h-full">
              <BannerCarousel />
            </div>

            <div className="md:col-span-1 h-full flex flex-col gap-6">
              
              {/* 1. Card Santo do Dia (Topo) */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 flex-grow flex flex-col transition-all hover:shadow-xl hover:border-primary-100 group">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-serif font-bold text-slate-800">Santo do Dia</h3>
                  <Sparkles className="text-gold-500 opacity-30 group-hover:opacity-100 transition-opacity" size={20} />
                </div>
                
                {DATA_LOADING ? (
                   <div className="flex items-center gap-4 mb-4 animate-pulse">
                     <div className="w-16 h-16 rounded-2xl bg-slate-100"></div>
                     <div className="flex-grow space-y-2">
                        <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                     </div>
                   </div>
                ) : currentSaint ? (
                  <div className="flex items-start gap-4 mb-4">
                    <img src={currentSaint.imageUrls[0]} alt={currentSaint.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-gold-100 shadow-sm flex-shrink-0" />
                    <div className="min-w-0">
                      {/* Ajustado para line-clamp-3 para permitir mais texto no título */}
                      <h4 className="font-bold text-primary-900 text-sm leading-tight line-clamp-3">{currentSaint.name}</h4>
                      {/* Mantido 3 linhas para a bio */}
                      <p className="text-xs text-slate-500 mt-1 line-clamp-3 italic font-serif leading-relaxed">
                        {currentSaint.quote || (currentSaint.bio ? (currentSaint.bio.length > 200 ? currentSaint.bio.substring(0, 200) + '...' : currentSaint.bio) : '')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 mb-4 opacity-50">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300"><Sparkles size={24}/></div>
                    <div><p className="text-xs font-bold text-slate-400">Memorial em atualização...</p></div>
                  </div>
                )}
                
                <div className="mt-auto">
                  {/* Alterado para link externo */}
                  <a 
                    href={currentSaint?.external_link || "https://santo.cancaonova.com/"} 
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-primary-50 text-primary-700 font-black uppercase text-[10px] tracking-widest py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-primary-600 hover:text-white transition-all shadow-sm group-hover:shadow-md"
                  >
                    <BookOpen size={14} />
                    Ler Biografia
                  </a>
                </div>
              </div>

              {/* 2. Card Liturgia Diária (Baixo) */}
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-0 flex-grow flex flex-col transition-all hover:shadow-xl hover:border-primary-100 group overflow-hidden">
                 {/* Header Colorido Simplificado */}
                 <div className={`${currentLiturgy ? liturgicalColors[currentLiturgy.liturgical_color] : 'bg-primary-900'} p-4 text-white`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-serif font-bold leading-none">Liturgia Diária</h3>
                            <p className="text-xs opacity-90 mt-1 font-medium">{formattedLiturgyDate}</p>
                        </div>
                        <BookOpen size={24} className="opacity-80" />
                    </div>
                 </div>
                 
                 <div className="p-6 flex-grow flex flex-col">
                    {DATA_LOADING ? (
                        <div className="space-y-3 mb-6 animate-pulse">
                            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                            <div className="h-3 bg-slate-100 rounded"></div>
                            <div className="h-3 bg-slate-100 rounded"></div>
                        </div>
                    ) : currentLiturgy ? (
                    <div className="space-y-3 mb-4">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2 gap-3">
                            <span className="text-xs font-bold text-slate-500 uppercase whitespace-nowrap flex-shrink-0">1ª Leitura</span>
                            <span className="text-xs font-serif font-bold text-primary-700 truncate max-w-[70%] text-right" title={currentLiturgy.first_reading.reference}>{currentLiturgy.first_reading.reference}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2 gap-3">
                            <span className="text-xs font-bold text-slate-500 uppercase whitespace-nowrap flex-shrink-0">Salmo</span>
                            <span className="text-xs font-serif font-bold text-primary-700 truncate max-w-[70%] text-right" title={currentLiturgy.psalm.reference}>{currentLiturgy.psalm.reference}</span>
                        </div>
                        {currentLiturgy.second_reading && (
                            <div className="flex justify-between items-center border-b border-slate-100 pb-2 gap-3">
                                <span className="text-xs font-bold text-slate-500 uppercase whitespace-nowrap flex-shrink-0">2ª Leitura</span>
                                <span className="text-xs font-serif font-bold text-primary-700 truncate max-w-[70%] text-right" title={currentLiturgy.second_reading.reference}>{currentLiturgy.second_reading.reference}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center bg-primary-50 p-2 rounded-lg gap-3">
                            <span className="text-xs font-black text-primary-800 uppercase flex items-center gap-1 whitespace-nowrap flex-shrink-0"><Bookmark size={10}/> Evangelho</span>
                            <span className="text-xs font-serif font-black text-primary-900 truncate max-w-[65%] text-right" title={currentLiturgy.gospel.reference}>{currentLiturgy.gospel.reference}</span>
                        </div>
                    </div>
                    ) : (
                    <div className="py-4 opacity-50 flex items-center gap-3 justify-center h-full">
                        <p className="text-xs font-bold text-slate-400 italic">Atualizando liturgia...</p>
                    </div>
                    )}
                    
                    <div className="mt-auto">
                        <a 
                            href={currentLiturgy?.external_link || "https://www.cnbb.org.br/liturgia-diaria/"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-slate-50 text-slate-700 font-black uppercase text-[10px] tracking-widest py-3 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-primary-900 hover:text-white transition-all shadow-sm group-hover:shadow-md"
                        >
                            <ExternalLink size={14} />
                            Ler na Íntegra (CNBB)
                        </a>
                    </div>
                 </div>
              </div>

            </div>
          </div>
        </section>

        <NearbySearch />

        {/* Radar da Fé */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-slate-800 flex items-center gap-2">
                <Sun className="text-gold-500 w-6 h-6" />
                Eventos em Destaque
              </h2>
              <p className="text-slate-500">Acontecimentos na sua região</p>
            </div>
            <Link to="/agenda" className="text-primary-600 font-medium hover:text-primary-800 flex items-center gap-1 text-sm transition-all group">
              Ver agenda completa <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {upcomingEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>

        {/* Ranking Dashboard */}
        <EventRankingDashboard />

        {/* Blog Highlights */}
        <section className="pb-8">
          <div className="flex justify-between items-end mb-6 px-2">
            <h2 className="text-2xl font-serif font-bold text-slate-800">Formação e Notícias</h2>
            <Link to="/conteudo" className="text-primary-600 font-bold hover:text-primary-800 flex items-center gap-1 text-sm transition-all group">
              Ver acervo completo <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {BLOG_POSTS.slice(0, 3).map(post => (
              <Link key={post.id} to={`/conteudo/${post.id}`} className="group space-y-3">
                <div className="aspect-video bg-slate-200 rounded-[1.5rem] overflow-hidden shadow-sm group-hover:shadow-xl transition-all border border-slate-100">
                  <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="px-2">
                  <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest">{post.category}</span>
                  <h3 className="font-serif font-bold text-lg text-slate-800 group-hover:text-primary-700 leading-tight mt-1">{post.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default Home;
