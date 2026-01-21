import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DailyLiturgy, LiturgicalColor } from '../types';

interface CalendarGridModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  liturgyData?: DailyLiturgy[];
}

const isSameDay = (d1: Date, d2: Date) => d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();

const liturgicalColorDotClasses: Record<LiturgicalColor, string> = {
    'Verde': 'bg-green-500', 'Branco': 'bg-slate-300', 'Roxo': 'bg-purple-500', 'Vermelho': 'bg-red-500', 'Rosa': 'bg-pink-400', 'Preto': 'bg-gray-800'
};

const CalendarGridModal: React.FC<CalendarGridModalProps> = ({ isOpen, onClose, selectedDate, onDateSelect, liturgyData }) => {
  const [displayDate, setDisplayDate] = useState(selectedDate);

  useEffect(() => {
    if (isOpen) {
      setDisplayDate(selectedDate);
    }
  }, [isOpen, selectedDate]);

  const changeMonth = (offset: number) => {
    setDisplayDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + offset);
      return newDate;
    });
  };

  const calendarDays = useMemo(() => {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    // Padding for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push({ key: `pad-start-${i}`, isPadding: true });
    }
    // Days of the current month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ key: `${year}-${month}-${day}`, day, date: new Date(year, month, day) });
    }
    // Padding for next month
    while (days.length % 7 !== 0) {
      days.push({ key: `pad-end-${days.length}`, isPadding: true });
    }
    return days;
  }, [displayDate]);

  const liturgyMap = useMemo(() => {
      if (!liturgyData) return new Map();
      const monthLiturgy = liturgyData.filter(l => new Date(l.date + 'T12:00:00').getMonth() === displayDate.getMonth());
      return new Map(monthLiturgy.map(l => [l.date.substring(8, 10), l.liturgical_color]));
  }, [liturgyData, displayDate]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-200">
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-lg font-bold text-slate-800">
                  {displayDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                </h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => changeMonth(-1)} className="p-1.5 rounded-md hover:bg-slate-100"><ChevronLeft size={20} /></button>
                  <button onClick={() => changeMonth(1)} className="p-1.5 rounded-md hover:bg-slate-100"><ChevronRight size={20} /></button>
                  <button onClick={onClose} className="p-1.5 rounded-md hover:bg-slate-100 ml-2"><X size={20} /></button>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500 font-semibold mb-2">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((day, i) => <div key={i}>{day}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map(dayInfo => {
                  if (dayInfo.isPadding) return <div key={dayInfo.key}></div>;
                  
                  const isToday = isSameDay(dayInfo.date!, new Date());
                  const isSelected = isSameDay(dayInfo.date!, selectedDate);
                  const dayKey = String(dayInfo.day).padStart(2, '0');
                  const liturgicalColor = liturgyMap.get(dayKey);

                  return (
                    <div key={dayInfo.key} className="relative flex justify-center">
                      <button
                        onClick={() => onDateSelect(dayInfo.date!)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors
                          ${isSelected ? 'bg-primary-800 text-white' : ''}
                          ${!isSelected && isToday ? 'text-gold-600' : ''}
                          ${!isSelected ? 'hover:bg-slate-100' : ''}
                        `}
                      >
                        {dayInfo.day}
                      </button>
                      {isToday && <div className={`absolute inset-0 border-2 border-gold-400 rounded-full pointer-events-none`}></div>}
                      {liturgicalColor && <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${liturgicalColorDotClasses[liturgicalColor]}`}></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CalendarGridModal;