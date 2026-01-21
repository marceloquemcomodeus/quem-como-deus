
import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { BookOpen, Heart, Type, Maximize2, Minimize2, Calendar as CalendarIcon } from 'lucide-react';
import { DailyLiturgy, LiturgicalColor, FavoriteItem, Reading, Psalm, Gospel } from '../types';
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

const ReadingCard: React.FC<{title: string, reading: Reading | Psalm | Gospel | null, id: string, onFavorite: (item: FavoriteItem) => void, isFavorited: boolean, fontSizeClass: string}> = ({ title, reading, id, onFavorite, isFavorited, fontSizeClass }) => {
    if (!reading) return null;
    const isPsalm = 'response' in reading;
    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 md:p-8">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="font-serif text-3xl font-bold text-primary-900">{title}</h3>
                        <p className="text-sm font-black text-primary-500 mt-1 uppercase tracking-widest">{reading.reference}</p>
                    </div>
                    <button onClick={() => onFavorite({ id, type: 'reading', title, reference: reading.reference, date: id.substring(0, 10) })} className={`p-2.5 rounded-xl transition-all ${isFavorited ? 'text-red-500 bg-red-50 shadow-inner' : 'text-slate-300 hover:bg-slate-50'}`}><Heart size={22} className={isFavorited ? 'fill-current' : ''} /></button>
                </div>
                <div className={`font-serif text-slate-800 leading-relaxed whitespace-pre-wrap italic ${fontSizeClass}`}>
                    {isPsalm && <p className="font-bold italic text-primary-700 mb-6 border-l-4 border-gold-400 pl-4 bg-slate-50 py-3 rounded-r-lg">R. {(reading as Psalm).response}</p>}
                    {'acclamation' in reading && <p className="font-bold italic text-primary-700 mb-6 border-l-4 border-gold-400 pl-4 bg-slate-50 py-3 rounded-r-lg">{(reading as Gospel).acclamation}</p>}
                    {reading.text}
                </div>
            </div>
        </div>
    );
};

const LiturgiaPage: React.FC = () => {
    const { dailyLiturgies: DAILY_LITURGIES } = useData();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [fontSize, setFontSize] = useState(1);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const { toggleFavorite, isFavorited } = useFavorites();

    const liturgyData: DailyLiturgy | undefined = useMemo(() => DAILY_LITURGIES.find(l => l.date === formatDateKey(currentDate)), [currentDate, DAILY_LITURGIES]);
    const fontSizeClasses = ['text-base md:text-lg', 'text-lg md:text-xl', 'text-xl md:text-2xl'];
    
    // Mapeamento de cores para o fundo do cabeçalho
    const liturgicalHeaderColors: Record<LiturgicalColor, string> = { 
        'Verde': 'bg-green-700', 
        'Branco': 'bg-amber-400', // Branco/Dourado festivo
        'Roxo': 'bg-purple-800', 
        'Vermelho': 'bg-red-700', 
        'Rosa': 'bg-pink-600', 
        'Preto': 'bg-slate-900' 
    };

    // Cor do ícone dentro do cabeçalho (contraste)
    const iconContainerColor: Record<LiturgicalColor, string> = {
        'Verde': 'bg-green-800 border-green-600',
        'Branco': 'bg-amber-500 border-amber-300',
        'Roxo': 'bg-purple-900 border-purple-700',
        'Vermelho': 'bg-red-800 border-red-600',
        'Rosa': 'bg-pink-700 border-pink-500',
        'Preto': 'bg-black border-slate-700'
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
                                    Cor Litúrgica: {liturgyData.liturgical_color}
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

            <div className={`max-w-4xl mx-auto transition-all duration-300 ${isFocusMode ? 'max-w-5xl' : 'px-4 -mt-10 relative z-20'}`}>
                {!isFocusMode && <HorizontalDateNavigator currentDate={currentDate} setCurrentDate={setCurrentDate} onCalendarClick={() => setIsCalendarOpen(true)} />}
                
                <div className="flex justify-between items-center mb-6 mt-8">
                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-slate-900 capitalize">{currentDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
                        <button onClick={() => setFontSize(s => Math.max(0, s - 1))} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500" title="Diminuir Fonte"><Type size={14} />-</button>
                        <button onClick={() => setFontSize(s => Math.min(2, s + 1))} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500" title="Aumentar Fonte"><Type size={16} />+</button>
                        <div className="w-px h-4 bg-slate-200 mx-1"></div>
                        <button onClick={() => setIsFocusMode(!isFocusMode)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500">{isFocusMode ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div key={formatDateKey(currentDate)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
                        {liturgyData ? (
                            <div className="space-y-8 pb-20">
                                <ReadingCard title="1ª Leitura" reading={liturgyData.first_reading} id={`${liturgyData.date}-first`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-first`)} fontSizeClass={fontSizeClasses[fontSize]} />
                                <ReadingCard title="Salmo Responsorial" reading={liturgyData.psalm} id={`${liturgyData.date}-psalm`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-psalm`)} fontSizeClass={fontSizeClasses[fontSize]} />
                                {liturgyData.second_reading && <ReadingCard title="2ª Leitura" reading={liturgyData.second_reading} id={`${liturgyData.date}-second`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-second`)} fontSizeClass={fontSizeClasses[fontSize]} />}
                                <ReadingCard title="Evangelho" reading={liturgyData.gospel} id={`${liturgyData.date}-gospel`} onFavorite={toggleFavorite} isFavorited={isFavorited(`${liturgyData.date}-gospel`)} fontSizeClass={fontSizeClasses[fontSize]} />

                                <div className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-200 border-l-[12px] border-l-gold-500 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 opacity-5">
                                        <BookOpen size={120} className="text-primary-900" />
                                    </div>
                                    <h3 className="font-serif text-3xl font-bold text-primary-900 flex items-center gap-3 mb-8"><BookOpen size={28} className="text-gold-600" /> Reflexão do Dia</h3>
                                    <div className={`font-serif text-slate-700 leading-relaxed italic whitespace-pre-wrap ${fontSizeClasses[fontSize]}`}>
                                        {liturgyData.reflection}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-200 p-16 text-center">
                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <CalendarIcon className="text-slate-300" size={40} />
                                </div>
                                <h3 className="text-2xl font-serif font-bold text-slate-800">Liturgia não disponível</h3>
                                <p className="text-slate-500 mt-2 max-w-sm mx-auto">Esta data ainda não possui textos litúrgicos registrados.</p>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default LiturgiaPage;
