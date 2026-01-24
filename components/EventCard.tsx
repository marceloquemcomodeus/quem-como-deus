
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Share2, Bell, User, Heart, Check } from 'lucide-react';
import { Event } from '../types';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';

interface EventCardProps {
  event: Event;
  compact?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ event, compact = false }) => {
  const { clergy: CLERGY, churchLocations: CHURCH_LOCATIONS } = useData();
  const date = new Date(event.startTime);
  
  const timeString = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dateString = date.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'long' });
  
  const celebrant = CLERGY.find(c => c.id === event.celebrantId);
  const location = CHURCH_LOCATIONS.find(l => l.id === event.locationId);

  const [isCheckedIn, setIsCheckedIn] = useState(false);

  useEffect(() => {
    try {
        const stored = window.localStorage.getItem('qcd-checkins');
        if (stored) {
            const checkins: string[] = JSON.parse(stored);
            setIsCheckedIn(Array.isArray(checkins) && checkins.includes(event.id));
        }
    } catch (error) {
        console.warn("Error reading check-ins from localStorage", error);
        setIsCheckedIn(false);
    }
  }, [event.id]);

  const handleCheckIn = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    
    try {
        const stored = window.localStorage.getItem('qcd-checkins');
        const checkins: string[] = stored ? JSON.parse(stored) : [];
        
        let newCheckins: string[];
        if (checkins.includes(event.id)) {
            newCheckins = checkins.filter(id => id !== event.id);
        } else {
            newCheckins = [...checkins, event.id];
        }
        
        window.localStorage.setItem('qcd-checkins', JSON.stringify(newCheckins));
        setIsCheckedIn(!isCheckedIn);
    } catch (error) {
        console.error("Failed to update check-ins", error);
        alert("Não foi possível salvar sua presença localmente.");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow overflow-hidden group flex flex-col h-full">
      {event.image && (
        <Link to={`/agenda/${event.id}`} className="block h-40 w-full overflow-hidden relative">
          <img 
            src={event.image} 
            alt={event.title} 
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold text-primary-900 uppercase tracking-wide shadow-sm">
            {event.type}
          </div>
        </Link>
      )}
      
      <div className={`p-4 flex flex-col flex-grow ${compact ? 'p-3' : ''}`}>
        {!event.image && (
          <div className="mb-2 inline-flex self-start bg-primary-50 text-primary-700 px-2 py-1 rounded text-xs font-semibold">
            {event.type}
          </div>
        )}
        
        <Link to={`/agenda/${event.id}`}>
          <h3 className={`font-serif font-bold text-slate-900 mb-1 group-hover:text-primary-700 transition-colors ${compact ? 'text-sm' : 'text-lg'}`}>
            {event.title}
          </h3>
        </Link>
        
        <div className="space-y-2 mt-2 flex-grow">
          <div className="flex items-start gap-2 text-slate-600 text-sm">
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary-500" />
            <span className="line-clamp-1">{location?.name || 'Local não informado'}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 text-sm">
            <Calendar className="w-4 h-4 flex-shrink-0 text-primary-500" />
            <span className="capitalize">{dateString}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 text-sm">
             <Clock className="w-4 h-4 flex-shrink-0 text-primary-500" />
             <span>{timeString}</span>
          </div>
          {celebrant && !compact && (
            <div className="flex items-start gap-2 text-xs text-slate-500 mt-2 italic border-t border-slate-100 pt-2">
              <User className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <span>
                Celebrante: <Link to={`/clero/${celebrant.id}`} className="text-primary-600 hover:underline">{celebrant.title} {celebrant.name}</Link>
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
          <Link to={`/agenda/${event.id}`} className="text-primary-600 text-sm font-medium hover:text-primary-800 flex items-center gap-1">
            Mais detalhes
          </Link>
          <div className="flex gap-1">
            <button 
              onClick={handleCheckIn}
              className={`group/attend rounded-lg transition-all duration-200 w-[80px] h-9 flex items-center justify-center gap-1.5 ${
                isCheckedIn
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
              }`}
              title={isCheckedIn ? "Presença confirmada!" : "Confirmar presença"}
              aria-label={isCheckedIn ? "Cancelar presença" : "Confirmar presença"}
            >
              {isCheckedIn ? (
                <>
                  <Check size={14} />
                  <span className="text-xs font-bold">Presente</span>
                </>
              ) : (
                <>
                  <span className="group-hover/attend:hidden"><Heart className="w-4 h-4" /></span>
                  <span className="hidden group-hover/attend:inline text-xs font-bold whitespace-nowrap">Eu vou</span>
                </>
              )}
            </button>
            <button className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors" title="Compartilhar" aria-label="Compartilhar evento">
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
