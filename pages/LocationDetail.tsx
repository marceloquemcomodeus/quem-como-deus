
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { MapPin, Clock, Navigation, Calendar, Sparkles, History, Building, MessageCircle, Facebook, Instagram, Globe, Phone, ShieldCheck, Heart, Users, ChevronRight, Church, X, Maximize2 } from 'lucide-react';
import EventCard from '../components/EventCard';
import CollaborationWidget from '../components/CollaborationWidget';

const ScheduleSection: React.FC<{ title: string, icon: React.ReactNode, schedule?: any[] }> = ({ title, icon, schedule }) => {
    if (!schedule || schedule.length === 0) return null;
    return (
        <div className="mt-8">
            <h3 className="text-xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                {icon}
                {title}
            </h3>
            <div className="overflow-x-auto bg-slate-50 rounded-2xl border border-slate-100">
                <table className="w-full text-sm text-left text-slate-600">
                    <tbody>
                        {schedule.map((item, idx) => (
                            <tr key={idx} className="border-b border-white last:border-0">
                                <td className="px-6 py-3 font-bold text-slate-900 w-1/3">{item.day}</td>
                                <td className="px-6 py-3 flex flex-wrap gap-2">
                                    {item.times.map((time: string) => (
                                        <span key={time} className="bg-white text-primary-700 px-2 py-0.5 rounded-md font-mono border border-primary-50 shadow-sm">{time}</span>
                                    ))}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const LocationDetail: React.FC = () => {
  const { churchLocations: CHURCH_LOCATIONS, events: EVENTS, dioceses: DIOCESES } = useData();
  const { locationId } = useParams<{ locationId: string }>();
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const location = CHURCH_LOCATIONS.find(l => l.id === locationId);
  const diocese = location ? DIOCESES.find(d => d.id === location.dioceseId) : null;
  const relatedEvents = EVENTS.filter(e => e.locationId === locationId);
  
  const subCommunities = CHURCH_LOCATIONS.filter(l => l.parishId === locationId);
  const isParishLevel = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'].includes(location?.type || '');

  if (!location) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Local não encontrado</h1>
        <Link to="/comunidades" className="text-primary-600 hover:underline mt-4 inline-block">
          Voltar para Comunidades
        </Link>
      </div>
    );
  }

  const googleMapsUrl = location.googleMapsUrl || (location.placeId 
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.name)}&query_place_id=${location.placeId}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.name} ${location.address}`)}`);

  const formatFoundingDate = (date?: string) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  
  return (
    <div className="bg-slate-50 pb-12">
      {/* Hero Image */}
      <div className="h-64 md:h-96 w-full relative">
        <img src={location.image} alt={location.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-8">
          <div className="flex flex-wrap gap-2 mb-3">
             <span className="text-xs font-black text-white uppercase tracking-widest bg-primary-600 px-3 py-1 rounded-full shadow-lg">
                {location.type}
             </span>
             <span className="text-xs font-black text-primary-900 uppercase tracking-widest bg-gold-400 px-3 py-1 rounded-full shadow-lg">
                {location.city}
             </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-white drop-shadow-xl">
            {location.name} 
            <span className="text-2xl md:text-4xl ml-2 font-sans font-medium opacity-90 inline-block">
              {isParishLevel 
                 ? `(${location.city}/${location.state})` 
                 : `(${location.neighborhood || location.city})`
              }
            </span>
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 mt-2">
            {diocese && (
              <Link to={`/diocese/${diocese.id}`} className="text-primary-100 font-medium flex items-center gap-2 hover:text-gold-400 transition-colors w-fit group">
                <Building className="w-4 h-4 text-gold-500 group-hover:scale-110 transition-transform" /> 
                <span className="border-b border-transparent group-hover:border-gold-400">{diocese.name}</span>
              </Link>
            )}
            {location.foundingDate && (
              <div className="text-primary-100/70 text-xs font-medium flex items-center gap-1.5">
                <History size={14} className="text-gold-500/50" />
                <span>Fundada em {formatFoundingDate(location.foundingDate)}</span>
              </div>
            )}
          </div>
          
          {/* Collaboration Widget (Dark Mode for Hero) */}
          <CollaborationWidget 
            entityId={location.id} 
            entityName={location.name} 
            entityType={location.type === 'Comunidade' ? 'community' : 'parish'} 
            updatedAt={location.updated_at}
            darkBackground
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            {/* Horários */}
            <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 md:p-10">
                <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-6">
                    <h2 className="text-3xl font-serif font-bold text-slate-800 flex items-center gap-3">
                        <Clock className="w-8 h-8 text-primary-600" />
                        Guia de Horários
                    </h2>
                    <div className="hidden md:flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <ShieldCheck size={16} className="text-green-500" /> Verificado pela Cúria
                    </div>
                </div>
                
                <ScheduleSection title="Missas e Celebrações" icon={<Heart className="text-red-500" />} schedule={location.massSchedule} />
                <ScheduleSection title="Confissões e Atendimento Espiritual" icon={<Sparkles className="text-gold-500" />} schedule={location.confessionSchedule} />
                <ScheduleSection title="Secretaria e Atendimento ao Público" icon={<Building className="text-blue-500" />} schedule={location.officeHours} />

                {(!location.massSchedule?.length && !location.confessionSchedule?.length && !location.officeHours?.length) && (
                    <div className="text-center py-12 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500 font-medium">Os horários fixos estão sendo atualizados para este local.</p>
                    </div>
                )}
            </div>

            {/* Hierarquia: Comunidades da Paróquia */}
            {isParishLevel && subCommunities.length > 0 && (
              <section className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                 <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-serif font-bold text-slate-800 flex items-center gap-3">
                      <Users className="text-primary-600" /> Comunidades e Capelas
                    </h2>
                    <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-xs font-bold">{subCommunities.length} locais</span>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {subCommunities.map(comm => (
                      <Link key={comm.id} to={`/comunidades/${comm.id}`} className="group flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-primary-400 hover:bg-white hover:shadow-lg transition-all">
                        <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-slate-200">
                          <img src={comm.image} alt={comm.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <h3 className="font-bold text-slate-900 truncate group-hover:text-primary-700 transition-colors">{comm.name}</h3>
                          <p className="text-xs text-slate-500 truncate">{comm.neighborhood || comm.city}</p>
                        </div>
                        <ChevronRight className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                      </Link>
                    ))}
                 </div>
              </section>
            )}

            {/* Eventos */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
                <h2 className="text-2xl font-serif font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Calendar className="w-7 h-7 text-primary-600" />
                Eventos Especiais e Festas
                </h2>
                {relatedEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {relatedEvents.map(event => (
                    <EventCard key={event.id} event={event} />
                    ))}
                </div>
                ) : (
                <div className="text-center py-10 bg-slate-50 rounded-2xl">
                    <p className="text-slate-500 italic">Sem eventos extraordinários agendados para os próximos dias.</p>
                </div>
                )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            
            {/* Foto Reduzida do Local (Amplia ao clicar) */}
            <div className="bg-white p-2 rounded-3xl shadow-xl border border-slate-200">
                <div 
                    className="rounded-2xl overflow-hidden relative border border-slate-100 group cursor-zoom-in"
                    onClick={() => setIsImageModalOpen(true)}
                    title="Clique para ampliar"
                >
                    <img
                        src={location.image}
                        alt={`Foto de ${location.name}`}
                        className="w-full h-auto object-cover block group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                        <Maximize2 className="text-white opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all drop-shadow-md" size={32} />
                    </div>
                </div>
            </div>

            <div className="bg-primary-900 rounded-3xl shadow-2xl border border-primary-800 p-8 text-white">
              <h3 className="font-serif font-bold text-2xl mb-6 text-gold-400">Localização</h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-primary-800 p-2 rounded-xl mt-1"><MapPin className="text-gold-500 w-5 h-5" /></div>
                  <div>
                     <p className="font-bold leading-tight">
                        {location.address}{location.streetNumber && `, ${location.streetNumber}`}
                     </p>
                     <p className="text-sm text-primary-200 mt-1">{location.neighborhood && `${location.neighborhood}, `}{location.city} - {location.state}</p>
                  </div>
                </div>
                <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="w-full bg-gold-500 text-primary-900 font-black py-4 px-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-gold-400 transition-all shadow-xl active:scale-95 uppercase text-sm tracking-widest">
                    <Navigation className="w-5 h-5" /> Iniciar Navegação GPS
                </a>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
              <h3 className="font-bold text-slate-800 text-xl mb-6 flex items-center gap-2"><Phone className="text-primary-600" /> Canais de Contato</h3>
              <div className="space-y-4">
                {location.whatsapp && (
                  <a href={`https://wa.me/${location.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="w-full bg-[#25D366] text-white font-black py-4 px-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-[#128C7E] transition-all shadow-md active:scale-95">
                    <MessageCircle className="w-6 h-6" fill="white" /> WhatsApp Oficial
                  </a>
                )}
                {location.phone && (
                  <a href={`tel:${location.phone.replace(/\D/g, '')}`} className="w-full bg-slate-50 text-slate-800 font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors border border-slate-100">
                    <Phone className="w-4 h-4 text-primary-600" /> {location.phone}
                  </a>
                )}
                <div className="flex gap-2 pt-2">
                   {location.facebook && (
                     <a href={location.facebook.startsWith('http') ? location.facebook : `https://${location.facebook}`} target="_blank" rel="noreferrer" className="flex-1 bg-blue-50 text-blue-600 p-3 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors">
                        <Facebook size={20} />
                     </a>
                   )}
                   {location.instagram && (
                     <a href={location.instagram.startsWith('http') ? location.instagram : `https://${location.instagram}`} target="_blank" rel="noreferrer" className="flex-1 bg-pink-50 text-pink-600 p-3 rounded-xl flex items-center justify-center hover:bg-pink-100 transition-colors">
                        <Instagram size={20} />
                     </a>
                   )}
                   {location.website && (
                     <a href={location.website.startsWith('http') ? location.website : `https://${location.website}`} target="_blank" rel="noreferrer" className="flex-1 bg-slate-50 text-slate-600 p-3 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors">
                        <Globe size={20} />
                     </a>
                   )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Image Modal / Lightbox */}
      {isImageModalOpen && (
        <div 
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setIsImageModalOpen(false)}
        >
            <button 
                className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
                onClick={() => setIsImageModalOpen(false)}
            >
                <X size={32} />
            </button>
            <img 
                src={location.image} 
                alt={location.name} 
                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                onClick={(e) => e.stopPropagation()} 
            />
        </div>
      )}
    </div>
  );
};

export default LocationDetail;
