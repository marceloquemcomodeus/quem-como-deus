import React, { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HorizontalDateNavigatorProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  onCalendarClick: () => void;
}

const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

const HorizontalDateNavigator: React.FC<HorizontalDateNavigatorProps> = ({ currentDate, setCurrentDate, onCalendarClick }) => {
    const [viewDate, setViewDate] = useState(currentDate);
    const [direction, setDirection] = useState(0);

    useEffect(() => {
        setViewDate(currentDate);
    }, [currentDate]);
    
    const weekDays = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(viewDate);
        d.setDate(d.getDate() - 3 + i);
        return d;
    });

    const handleScrollView = (offset: number) => {
        setDirection(offset);
        setViewDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() + offset);
            return newDate;
        });
    };

    const handleDayClick = (day: Date) => {
        if (!isSameDay(day, currentDate)) {
            setCurrentDate(day);
        }
    };

    const variants = {
        enter: (direction: number) => ({
            x: direction > 0 ? '100%' : '-100%',
            opacity: 0,
        }),
        center: {
            x: '0%',
            opacity: 1,
        },
        exit: (direction: number) => ({
            x: direction < 0 ? '100%' : '-100%',
            opacity: 0,
        }),
    };

    return (
        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-4 mb-6 sticky top-20 z-20">
            <div className="flex items-center justify-between">
                <button onClick={() => handleScrollView(-1)} className="p-2 rounded-full hover:bg-slate-100"><ChevronLeft size={20} /></button>
                
                <div className="flex-grow h-14 relative overflow-hidden">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={viewDate.toISOString().split('T')[0]}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
                            className="absolute inset-0 flex items-center justify-center gap-1"
                        >
                            {weekDays.map(day => (
                                <button 
                                    key={day.toISOString()} 
                                    onClick={() => handleDayClick(day)} 
                                    className={`flex-shrink-0 w-12 h-14 rounded-lg flex flex-col items-center justify-center transition-colors ${
                                        isSameDay(day, currentDate) ? 'bg-primary-600 text-white' : 'hover:bg-slate-100'
                                    }`}
                                >
                                    <span className="text-xs uppercase">{day.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0,3)}</span>
                                    <span className="font-bold text-xl leading-tight">{day.getDate()}</span>
                                    <span className="text-[10px] capitalize font-medium -mt-1">{day.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
                                </button>
                            ))}
                        </motion.div>
                    </AnimatePresence>
                </div>

                <button onClick={() => handleScrollView(1)} className="p-2 rounded-full hover:bg-slate-100"><ChevronRight size={20} /></button>
                <button onClick={onCalendarClick} className="p-2 rounded-full hover:bg-slate-100 ml-2"><Calendar size={20} /></button>
            </div>
        </div>
    );
};

export default HorizontalDateNavigator;