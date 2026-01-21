
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Calendar, Cross, Heart, Type, Maximize2, Minimize2, Share2, Download, ChevronDown, Sparkles } from 'lucide-react';
import { SaintOfDay, FavoriteItem, SaintProfile } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import HorizontalDateNavigator from '../components/HorizontalDateNavigator';
import CalendarGridModal from '../components/CalendarGridModal';

const formatDateKey = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const useFavorites = () => {
    const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
    useEffect(() => {
        try { const item = window.localStorage.getItem('qcd-favorites'); setFavorites(item ? JSON.parse(item) : []); } catch (error) { console.error(error); }
    }, []);

    const toggleFavorite = (item: FavoriteItem) => {
        setFavorites(prev => {
            const isFavorited = prev.some(fav => fav.id === item.id);
            const newFavorites = isFavorited ? prev.filter(fav => fav.id !== item.id) : [...prev, item];
            try { window.localStorage.setItem('qcd-favorites', JSON.stringify(newFavorites)); } catch (error) { console.error(error); }
            return newFavorites;
        });
    };
    const isFavorited = (id: string) => favorites.some(fav => fav.id === id);
    return { toggleFavorite, isFavorited };
};

const SecondarySaintCard: React.FC<{ saint: SaintProfile; onFavorite: (item: FavoriteItem) => void; isFavorited: boolean; fontSizeClass: string; date: string }> = ({ saint, onFavorite, isFavorited, fontSizeClass, date }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const favoriteItem: FavoriteItem = { id: `saint-${saint.id}`, type: 'saint', title: saint.name, date };

    return (
        <div className="bg-white rounded-[1.5rem] shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md">
            <button
                className="w-full flex justify-between items-center p-5 text-left"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl overflow-hidden shadow-inner bg-slate-100 flex-shrink-0">
                        <img src={saint.imageUrls[0]} alt={saint.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                        <h3 className="font-serif font-bold text-xl text-primary-900 leading-tight">{saint.name}</h3>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Clique para ler mais</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={(e) => { e.stopPropagation(); onFavorite(favoriteItem); }} className={`p-2.5 rounded-xl transition-all ${isFavorited ? 'text-red-500 bg-red-50 shadow-inner' : 'text-slate-300 hover:bg-slate-50'}`}><Heart size={20} className={isFavorited ? 'fill-current' : ''} /></button>
                    <ChevronDown size={24} className={`text-slate-300 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-primary-500' : ''}`} />
                </div>
            </button>
            <AnimatePresence>
                {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <div className="p-8 pt-2 border-t border-slate-100">
                            <article className={`font-serif leading-relaxed text-slate-700 whitespace-pre-wrap mb-10 ${fontSizeClass}`}>
                                {saint.bio}
                            </article>
                            <section className="bg-gradient-to-br from-primary-900 to-primary-800 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
                                <Sparkles className="absolute top-0 right-0 m-6 opacity-10" size={80} />
                                <h3 className="font-serif text-2xl font-bold text-gold-400 flex items-center gap-3 mb-6"><Cross size={24} /> Oração a {saint.name}</h3>
                                <p className={`font-serif leading-relaxed italic text-primary-50 whitespace-pre-wrap ${fontSizeClass}`}>{saint.prayer}</p>
                            </section>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const SantoPage: React.FC = () => {
    const { saintsOfTheDay: SAINTS_OF_THE_DAY } = useData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [fontSize, setFontSize] = useState(1);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const { toggleFavorite, isFavorited } = useFavorites();

    const saintData: SaintOfDay | undefined = useMemo(() => SAINTS_OF_THE_DAY.find(s => s.date === formatDateKey(currentDate)), [currentDate, SAINTS_OF_THE_DAY]);
    const principalSaint = saintData?.saints?.[0];
    const otherSaints = saintData?.saints?.slice(1);
    const fontSizeClasses = ['text-base md:text-lg', 'text-lg md:text-xl', 'text-xl md:text-2xl'];

    return (
        <div className={`bg-slate-50 min-h-screen ${isFocusMode ? 'p-4 md:p-8' : ''}`}>
             <CalendarGridModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                selectedDate={currentDate}
                onDateSelect={(date) => { setCurrentDate(date); setIsCalendarOpen(false); }}
            />

            <AnimatePresence mode="wait">
                <motion.div key={formatDateKey(currentDate)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                    {principalSaint ? (
                        <>
                            {!isFocusMode && (
                                <header className="relative h-96 bg-primary-900">
                                    <img src={principalSaint.imageUrls[0]} alt={principalSaint.name} className="w-full h-full object-cover opacity-40" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-900/40 to-transparent"></div>
                                    <div className="absolute bottom-0 left-0 w-full">
                                        <div className="max-w-4xl mx-auto px-6 pb-12 text-center text-white">
                                            <span className="bg-gold-500 text-primary-950 text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full mb-4 inline-block shadow-lg">Testemunho de Fé</span>
                                            <h1 className="text-5xl md:text-7xl font-serif font-bold drop-shadow-2xl">{principalSaint.name}</h1>
                                        </div>
                                    </div>
                                </header>
                            )}

                            <div className={`max-w-4xl mx-auto relative z-10 ${isFocusMode ? 'max-w-5xl' : 'px-4 -mt-12'}`}>
                                {!isFocusMode && <HorizontalDateNavigator currentDate={currentDate} setCurrentDate={setCurrentDate} onCalendarClick={() => setIsCalendarOpen(true)} />}
                                
                                <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 p-8 md:p-16 mb-12">
                                    <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-6">
                                        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
                                            <button onClick={() => setFontSize(s => Math.max(0, s - 1))} className="p-2.5 rounded-xl hover:bg-white hover:shadow-sm text-slate-500 transition-all"><Type size={14} />-</button>
                                            <button onClick={() => setFontSize(s => Math.min(2, s + 1))} className="p-2.5 rounded-xl hover:bg-white hover:shadow-sm text-slate-500 transition-all"><Type size={16} />+</button>
                                            <div className="w-px h-4 bg-slate-200 mx-1"></div>
                                            <button onClick={() => setIsFocusMode(!isFocusMode)} className="p-2.5 rounded-xl hover:bg-white hover:shadow-sm text-slate-500 transition-all">{isFocusMode ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button className="p-3 rounded-xl text-slate-400 hover:bg-slate-50 transition-colors"><Share2 size={22} /></button>
                                            <button onClick={() => toggleFavorite({id: `saint-${principalSaint.id}`, type: 'saint', title: principalSaint.name, date: saintData.date})} className={`p-3 rounded-xl transition-all ${isFavorited(`saint-${principalSaint.id}`) ? 'text-red-500 bg-red-50 shadow-inner' : 'text-slate-300 hover:bg-slate-50'}`}><Heart size={24} className={isFavorited(`saint-${principalSaint.id}`) ? 'fill-current' : ''} /></button>
                                        </div>
                                    </div>

                                    <article className={`font-serif leading-relaxed text-slate-700 whitespace-pre-wrap mb-16 ${fontSizeClasses[fontSize]}`}>
                                        {principalSaint.bio}
                                    </article>

                                    <section className="bg-gradient-to-br from-primary-900 to-primary-800 p-10 md:p-16 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                                        <Cross className="absolute top-0 right-0 m-12 opacity-5" size={140} />
                                        <h3 className="font-serif text-3xl font-bold text-gold-400 flex items-center gap-4 mb-8"><Cross size={32} /> Oração do Dia</h3>
                                        <p className={`font-serif leading-relaxed italic text-primary-50 whitespace-pre-wrap ${fontSizeClasses[fontSize]}`}>
                                            {principalSaint.prayer}
                                        </p>
                                    </section>
                                </div>

                                {otherSaints && otherSaints.length > 0 && (
                                    <div className="space-y-6 pb-20">
                                        <h2 className="font-serif text-3xl font-bold text-slate-800 flex items-center gap-3 px-4">
                                            <Sparkles className="text-gold-500" /> Outras Memórias de Hoje
                                        </h2>
                                        <div className="space-y-4">
                                            {otherSaints.map(saint => (
                                                <SecondarySaintCard 
                                                    key={saint.id} 
                                                    saint={saint} 
                                                    onFavorite={toggleFavorite}
                                                    isFavorited={isFavorited(`saint-${saint.id}`)}
                                                    fontSizeClass={fontSizeClasses[fontSize]}
                                                    date={saintData.date}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                       <div className="max-w-4xl mx-auto px-4 pt-20">
                           {!isFocusMode && <HorizontalDateNavigator currentDate={currentDate} setCurrentDate={setCurrentDate} onCalendarClick={() => setIsCalendarOpen(true)} />}
                           <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 p-20 text-center mt-10">
                               <Sparkles className="w-20 h-20 text-slate-200 mx-auto mb-6" />
                               <h3 className="text-3xl font-serif font-bold text-slate-800">Santo não encontrado</h3>
                               <p className="text-slate-500 mt-4 max-w-sm mx-auto italic">Os detalhes desta data ainda não foram registrados em nosso acervo.</p>
                           </div>
                       </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default SantoPage;
