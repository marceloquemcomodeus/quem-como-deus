import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { Calendar, Clock, MapPin, User, Navigation, Info, ChevronLeft } from 'lucide-react';
import EventCard from '../components/EventCard';

const EventDetail: React.FC = () => {
  const { events: EVENTS, churchLocations: CHURCH_LOCATIONS, clergy: CLERGY } = useData();
  const { eventId } = useParams<{ eventId: string }>();
  const event = EVENTS.find(e => e.id === eventId);
  
  const location = event ? CHURCH_LOCATIONS.find(l => l.id === event.locationId) : null;
  const celebrant = event ? CLERGY.find(c => c.id === event.celebrantId) : null;
  
  const relatedEvents = event && location 
    ? EVENTS.filter(e => e.locationId === location.id && e.id !== event.id).slice(0, 2)
    : [];

  if (!event || !location) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Evento não encontrado</h1>
        <Link to="/agenda" className="text-primary-600 hover:underline mt-4 inline-block">
          Voltar para a Agenda
        </Link>
      </div>
    );
  }

  const eventDate = new Date(event.startTime);
  const formattedDate = eventDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const formattedTime = eventDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  
  // Utiliza o Place ID para abertura precisa do pin oficial no Google Maps
  const googleMapsUrl = location.placeId 
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.name)}&query_place_id=${location.placeId}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.name} ${location.address}`)}`;

  return (
    <div className="bg-slate-50 pb-12">
      {/* Header */}
      <header className="h-72 w-full relative">
        <img src={event.image || location.image} alt={event.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent"></div>
        <div className="absolute top-6 left-6">
             <Link to="/agenda" className="text-sm text-white/80 hover:text-white bg-black/30 backdrop-blur-sm px-3 py-2 rounded-lg flex items-center gap-1">
                <ChevronLeft className="w-4 h-4" /> Voltar para a Agenda
            </Link>
        </div>
        <div className="absolute bottom-0 left-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-6">
          <span className="text-xs font-bold text-primary-900 uppercase tracking-wide bg-gold-400 px-2 py-1 rounded">
            {event.type}
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mt-2 drop-shadow-lg">{event.title}</h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-[-30px] relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            {/* Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-md border border-slate-200 p-4 flex items-center gap-4">
                <Calendar className="w-8 h-8 text-primary-500 flex-shrink-0" />
                <div><p className="font-bold text-slate-800">Data e Hora</p><p className="text-sm text-slate-500">{formattedDate} às {formattedTime}</p></div>
              </div>
               <Link to={`/comunidades/${location.id}`} className="bg-white rounded-xl shadow-md border border-slate-200 p-4 flex items-center gap-4 hover:border-primary-300">
                <MapPin className="w-8 h-8 text-primary-500 flex-shrink-0" />
                <div><p className="font-bold text-slate-800">Local</p><p className="text-sm text-slate-500 truncate">{location.name}</p></div>
              </Link>
              {celebrant && (
                <Link to={`/clero/${celebrant.id}`} className="bg-white rounded-xl shadow-md border border-slate-200 p-4 flex items-center gap-4 hover:border-primary-300">
                  <User className="w-8 h-8 text-primary-500 flex-shrink-0" />
                  <div><p className="font-bold text-slate-800">Celebrante</p><p className="text-sm text-slate-500">{celebrant.title} {celebrant.name}</p></div>
                </Link>
              )}
            </div>

            {/* About the Event */}
            {event.description && (
                <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8">
                    <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <StatusInfo className="w-6 h-6 text-primary-500" />
                        Sobre o Evento
                    </h2>
                    <p className="text-slate-600 leading-relaxed font-serif">
                        {event.description}
                    </p>
                </div>
            )}

            {relatedEvents.length > 0 && (
                <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8">
                    <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4">
                        Mais Eventos em {location.name}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {relatedEvents.map(relatedEvent => (
                            <EventCard key={relatedEvent.id} event={relatedEvent} />
                        ))}
                    </div>
                </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6">
                <h3 className="font-bold text-slate-800 mb-4 text-lg">Localização</h3>
                <div className="flex items-start gap-3 text-slate-700">
                <MapPin className="w-5 h-5 mt-1 text-slate-400 flex-shrink-0" />
                <p>{location.address}</p>
                </div>
                <a 
                href={googleMapsUrl}
                target="_blank" 
                rel="noopener noreferrer"
                className="mt-4 w-full bg-primary-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-primary-700 transition-colors"
                >
                <Navigation className="w-4 h-4" />
                Abrir no GPS
                </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

// Componente info para evitar erro de referência
const StatusInfo: React.FC<{className?: string}> = ({className}) => <Info className={className} />;

export default EventDetail;