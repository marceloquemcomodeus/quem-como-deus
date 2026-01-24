
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Heart, Maximize2, Minimize2, Share2, ExternalLink, Sparkles, BookOpen } from 'lucide-react';
import { SaintOfDay, FavoriteItem } from '../types';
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

const SantoPage: React.FC = () => {
    const { saintsOfTheDay: SAINTS_OF_THE_DAY } = useData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const { toggleFavorite, isFavorited } = useFavorites();

    const saintData: SaintOfDay | undefined = useMemo(() => SAINTS_OF_THE_DAY.find(s => s.date === formatDateKey(currentDate)), [currentDate, SAINTS_OF_THE_DAY]);
    const principalSaint = saintData?.saints?.[0];

    // Link Fixo para Canção Nova
    const targetLink = "https://santo.cancaonova.com/";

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
                                            <span className="bg-gold-500 text-primary-950 text-[10px] font-black uppercase tracking-[0.3em] px-3 py-1 rounded-full mb-4 inline-block shadow-lg">Santo do Dia</span>
                                            <h1 className="text-5xl md:text-7xl font-serif font-bold drop-shadow-2xl">{principalSaint.name}</h1>
                                        </div>
                                    </div>
                                </header>
                            )}

                            <div className={`max-w-3xl mx-auto relative z-10 ${isFocusMode ? 'max-w-4xl' : 'px-4 -mt-12'}`}>
                                {!isFocusMode && <HorizontalDateNavigator currentDate={currentDate} setCurrentDate={setCurrentDate} onCalendarClick={() => setIsCalendarOpen(true)} />}
                                
                                <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 p-8 md:p-12 mb-12">
                                    <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                                        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
                                            <button onClick={() => setIsFocusMode(!isFocusMode)} className="p-2.5 rounded-xl hover:bg-white hover:shadow-sm text-slate-500 transition-all">{isFocusMode ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button className="p-3 rounded-xl text-slate-400 hover:bg-slate-50 transition-colors"><Share2 size={22} /></button>
                                            <button onClick={() => toggleFavorite({id: `saint-${principalSaint.id}`, type: 'saint', title: principalSaint.name, date: saintData.date})} className={`p-3 rounded-xl transition-all ${isFavorited(`saint-${principalSaint.id}`) ? 'text-red-500 bg-red-50 shadow-inner' : 'text-slate-300 hover:bg-slate-50'}`}><Heart size={24} className={isFavorited(`saint-${principalSaint.id}`) ? 'fill-current' : ''} /></button>
                                        </div>
                                    </div>

                                    <div className="text-center space-y-8">
                                        <p className="text-slate-500 text-lg font-serif italic max-w-lg mx-auto">
                                            "Os santos são os amigos de Deus e nossos intercessores junto Dele."
                                        </p>
                                        
                                        <a 
                                            href={targetLink} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-3 bg-blue-600 text-white font-black uppercase text-sm tracking-widest py-4 px-8 rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 active:scale-95"
                                        >
                                            Ler Biografia (Canção Nova) <ExternalLink size={18} />
                                        </a>
                                        
                                        <p className="text-xs text-slate-400">
                                            Você será redirecionado para o portal da Canção Nova.
                                        </p>
                                    </div>
                                </div>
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
