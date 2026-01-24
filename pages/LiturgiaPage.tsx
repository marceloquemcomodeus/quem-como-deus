
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { BookOpen, Heart, Type, Maximize2, Minimize2, Calendar as CalendarIcon, ExternalLink } from 'lucide-react';
import { DailyLiturgy, LiturgicalColor, FavoriteItem } from '../types';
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
            const newFavorites = prev.some(fav => fav.id === item.id) ? prev.filter(fav => fav.id !== item.id) : [...prev, item];
            try { window.localStorage.setItem('qcd-favorites', JSON.stringify(newFavorites)); } catch (error) { console.error(error); }
            return newFavorites;
        });
    };
    const isFavorited = (id: string) => favorites.some(fav => fav.id === id);
    return { toggleFavorite, isFavorited };
};

const ReferenceCard: React.FC<{title: string, reference: string, id: string, onFavorite: (item: FavoriteItem) => void, isFavorited: boolean}> = ({ title, reference, id, onFavorite, isFavorited }) => {
    if (!reference) return null;
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex items-center justify-between group hover:border-primary-300 transition-colors">
            <div>
                <h3 className="font-bold text-slate-500 text-xs uppercase tracking-widest mb-1">{title}</h3>
                <p className="font-serif text-xl font-bold text-primary-900">{reference}</p>
            </div>
            <button onClick={() => onFavorite({ id, type: 'reading', title, reference, date: id.substring(0, 10) })} className={`p-2 rounded-xl transition-all ${isFavorited ? 'text-red-500 bg-red-50' : 'text-slate-300 hover:bg-slate-50'}`}>
                <Heart size={20} className={isFavorited ? 'fill-current' : ''} />
            </button>
        </div>
    );
};

const LiturgiaPage: React.FC = () => {
    const { dailyLiturgies: DAILY_LITURGIES } = useData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const { toggleFavorite, isFavorited } = useFavorites();

    const liturgyData: DailyLiturgy | undefined = useMemo(() => DAILY_LITURGIES.find(l => l.date === formatDateKey(currentDate)), [currentDate, DAILY_LITURGIES]);
    
    // Cores e Estilos
    const liturgicalHeaderColors: Record<LiturgicalColor, string> = { 
        'Verde': 'bg-green-700', 'Branco': 'bg-amber-400', 'Roxo': 'bg-purple-800', 
        'Vermelho': 'bg-red-700', 'Rosa': 'bg-pink-600', 'Preto': 'bg-slate-900' 
    };
    const iconContainerColor: Record<LiturgicalColor, string> = {
        'Verde': 'bg-green-800 border-green-600', 'Branco': 'bg-amber-500 border-amber-300',
        'Roxo': 'bg-purple-900 border-purple-700', 'Vermelho': 'bg-red-800 border-red-600',
        'Rosa': 'bg-pink-700 border-pink-500', 'Preto': 'bg-black border-slate-700'
    };

    const formattedHeaderDate = useMemo(() => {
        const dateStr = currentDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
        const weekDay = currentDate.toLocaleDateString('pt-BR', { weekday: 'long' });
        const weekDayCap = weekDay.charAt(0).toUpperCase() + weekDay.slice(1);
        return `${dateStr} - ${weekDayCap}`;
    }, [currentDate]);

    const headerBgClass = liturgyData ? liturgicalHeaderColors[liturgyData.liturgical_color] : 'bg-primary-900';
    const iconClass = liturgyData ? iconContainerColor[liturgyData.liturgical_color] : 'bg-primary-800 border-primary-700';
    const textColor = liturgyData?.liturgical_color === 'Branco' ? 'text-primary-900' : 'text-white';
    const subTextColor = liturgyData?.liturgical_color === 'Branco' ? 'text-primary-800' : 'text-primary-200';

    return (
        <div className={`bg-slate-50 min-h-screen ${isFocusMode ? 'p-4 md:p-8' : ''}`}>
            {!isFocusMode && (
                <header className={`relative pt-16 pb-24 overflow-hidden transition-colors duration-500 ${headerBgClass}`}>
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                    <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
                         <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-xl border-2 ${iconClass}`}>
                            <BookOpen className="text-white" size={32} />
                        </div>
                        <h1 className={`text-4xl md:text-5xl font-serif font-bold drop-shadow-md ${textColor}`}>Liturgia Diária</h1>
                        
                        {liturgyData ? (
                            <div className={`mt-4 font-medium text-lg flex flex-col items-center gap-1 ${subTextColor}`}>
                                <span className="uppercase tracking-widest text-xs font-black opacity-80">
                                    Cor: {liturgyData.liturgical_color}
                                </span>
                                <span>{liturgyData.season}</span>
                                <span className="text-base opacity-90 font-serif italic">{formattedHeaderDate}</span>
                            </div>
                        ) : (
                            <p className={`mt-2 font-medium italic ${subTextColor}`}>Carregando tempo litúrgico...</p>
                        )}
                    </div>
                </header>
            )}

            <CalendarGridModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                selectedDate={currentDate}
                onDateSelect={(date) => {
                    setCurrentDate(date);
                    setIsCalendarOpen(false);
                }}
                liturgyData={DAILY_LITURGIES}
            />

            <div className={`max-w-3xl mx-auto transition-all duration-300 ${isFocusMode ? 'max-w-4xl' : 'px-4 -mt-10 relative z-20'}`}>
                {!isFocusMode && <HorizontalDateNavigator currentDate={currentDate} setCurrentDate={setCurrentDate} onCalendarClick={() => setIsCalendarOpen(true)} />}
                
                <div className="flex justify-between items-center mb-6 mt-8">
                    <h2 className="text-2xl font-serif font-bold text-slate-900 capitalize">{currentDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                        <button onClick={() => setIsFocusMode(!isFocusMode)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">{isFocusMode ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div key={formatDateKey(currentDate)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                        {liturgyData ? (
                            <div className="space-y-6 pb-20">
                                <ReferenceCard title="1ª Leitura" reference={liturgyData.first_reading.reference} id={`${liturgyData.date}-first`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-first`)} />
                                <ReferenceCard title="Salmo Responsorial" reference={liturgyData.psalm.reference} id={`${liturgyData.date}-psalm`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-psalm`)} />
                                {liturgyData.second_reading && <ReferenceCard title="2ª Leitura" reference={liturgyData.second_reading.reference} id={`${liturgyData.date}-second`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-second`)} />}
                                <ReferenceCard title="Evangelho" reference={liturgyData.gospel.reference} id={`${liturgyData.date}-gospel`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-gospel`)} />

                                <div className="mt-8">
                                    <a 
                                        href={liturgyData.external_link || "https://www.cnbb.org.br/liturgia-diaria/"} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="w-full bg-primary-600 text-white font-black uppercase text-sm tracking-widest py-5 px-6 rounded-2xl flex items-center justify-center gap-3 hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/30 active:scale-95"
                                    >
                                        Ler na Íntegra (Site CNBB) <ExternalLink size={18} />
                                    </a>
                                    <p className="text-center text-xs text-slate-400 mt-4 max-w-sm mx-auto">
                                        Você será redirecionado para o site oficial da CNBB para ler os textos bíblicos completos, respeitando os direitos autorais.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 p-16 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CalendarIcon className="text-slate-300" size={40} />
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-slate-800">Liturgia não disponível</h3>
                                <p className="text-slate-500 mt-2 max-w-sm mx-auto">Esta data ainda não possui referências litúrgicas registradas.</p>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default LiturgiaPage;
