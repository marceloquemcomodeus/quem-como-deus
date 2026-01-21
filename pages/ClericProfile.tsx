import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { User, Calendar, BookOpen, ChevronLeft, Building2, MapPin, History, Facebook, Instagram, Globe, Clock, Building } from 'lucide-react';

const CelebrationListItem: React.FC<{ event: (any) }> = ({ event }) => {
  const { churchLocations: CHURCH_LOCATIONS } = useData();
  const location = CHURCH_LOCATIONS.find(l => l.id === event.locationId);
  const date = new Date(event.startTime);

  const day = date.toLocaleDateString('pt-BR', { day: 'numeric' });
  const month = date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <li className="flex items-center gap-4 p-3 bg-slate-50/50 rounded-lg border border-slate-200 hover:border-primary-200 hover:bg-white transition-all group">
      <div className="w-16 h-16 bg-primary-100 text-primary-700 rounded-lg flex flex-col items-center justify-center font-bold flex-shrink-0">
        <span className="text-xs uppercase">{month}</span>
        <span className="text-2xl leading-none">{day}</span>
      </div>
      <div className="flex-grow">
        <Link to={`/agenda/${event.id}`}>
          <h4 className="font-bold text-slate-800 group-hover:text-primary-700 transition-colors">{event.title}</h4>
        </Link>
        <div className="text-sm text-slate-500 flex items-center gap-x-3 gap-y-1 flex-wrap mt-1">
          <div className="flex items-center gap-1.5">
            <Clock size={14} />
            <span>{time}</span>
          </div>
          {location && (
            <div className="flex items-center gap-1.5">
              <MapPin size={14} />
              <Link to={`/comunidades/${location.id}`} className="hover:underline hover:text-primary-600">
                {location.name}
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  );
};


const ClericProfile: React.FC = () => {
  const { clergy: CLERGY, dioceses: DIOCESES, events: EVENTS, churchLocations: CHURCH_LOCATIONS } = useData();
  const { clericId } = useParams<{ clericId: string }>();
  const cleric = CLERGY.find(c => c.id === clericId);
  const diocese = cleric ? DIOCESES.find(d => d.id === cleric.dioceseId) : null;
  const parish = cleric?.parishId ? CHURCH_LOCATIONS.find(l => l.id === cleric.parishId) : null;

  const now = new Date();
  const upcomingEvents = EVENTS
    .filter(e => e.celebrantId === clericId && new Date(e.startTime) >= now)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  
  const pastEvents = EVENTS
    .filter(e => e.celebrantId === clericId && new Date(e.startTime) < now)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
    .slice(0, 5); // Show last 5 events

  if (!cleric) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Membro do Clero não encontrado</h1>
        <Link to="/clero" className="text-primary-600 hover:underline mt-4 inline-block">
          Voltar para o diretório
        </Link>
      </div>
    );
  }
  
  const hasSocials = cleric.website || cleric.facebook || cleric.instagram;

  const formatOrdinationDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString + 'T12:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  };
  
  const formatBirthday = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const [month, day] = dateString.split('-');
    const date = new Date(`2000-${month}-${day}T12:00:00`);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' });
  }

  return (
    <div className="bg-slate-50 pb-12">
      {/* Header Profile */}
      <header className="bg-white pt-12 pb-8 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link to="/clero" className="text-sm text-primary-600 hover:text-primary-800 flex items-center gap-1 mb-6">
                <ChevronLeft className="w-4 h-4" /> Voltar para o diretório
            </Link>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <img src={cleric.avatar} alt={cleric.name} className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg" />
            <div className="flex-grow text-center md:text-left">
              <h1 className="text-4xl font-serif font-bold text-slate-900">{cleric.title} {cleric.name}</h1>
              <p className="text-lg text-slate-500 mt-1">
                {cleric.role} da {diocese ? (
                  <Link to={`/diocese/${diocese.id}`} className="text-primary-600 hover:underline font-bold transition-colors">
                    {diocese.name}
                  </Link>
                ) : 'Diocese não informada'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-3xl mx-auto space-y-10">
          
            {/* Biography */}
            <section className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                <BookOpen size={20} className="text-primary-600"/> Biografia
              </h2>
              <p className="text-slate-600 leading-relaxed font-serif">
                {cleric.bio}
              </p>
            </section>

            {/* Information Section */}
            <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4 text-lg">Informações</h3>
               <dl className="text-sm text-slate-600 space-y-3">
                 <div className="flex"><dt className="w-28 font-semibold text-slate-900 flex-shrink-0">Posição:</dt><dd>{cleric.role}</dd></div>
                 <div className="flex">
                    <dt className="w-28 font-semibold text-slate-900 flex-shrink-0">Diocese:</dt>
                    <dd>{diocese ? <Link to={`/diocese/${diocese.id}`} className="text-primary-600 hover:underline">{diocese.name}</Link> : 'N/A'}</dd>
                 </div>
                 {parish && (<div className="flex"><dt className="w-28 font-semibold text-slate-900 flex-shrink-0">Paróquia:</dt><dd><Link to={`/comunidades/${parish.id}`} className="text-primary-600 hover:underline">{parish.name}</Link></dd></div>)}
                 <div className="flex"><dt className="w-28 font-semibold text-slate-900 flex-shrink-0">Ordenação:</dt><dd>{formatOrdinationDate(cleric.ordinationDate)}</dd></div>
                 <div className="flex"><dt className="w-28 font-semibold text-slate-900 flex-shrink-0">Aniversário:</dt><dd>{formatBirthday(cleric.birthday)}</dd></div>
               </dl>
            </section>
            
            {hasSocials && (
                 <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4 text-lg">Canais Sociais</h3>
                    <div className="space-y-3">
                        {cleric.facebook && (
                            <a href={cleric.facebook} target="_blank" rel="noopener noreferrer" className="w-full bg-blue-600 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors text-sm">
                                <Facebook size={16} /> Facebook
                            </a>
                        )}
                         {cleric.instagram && (
                            <a href={cleric.instagram} target="_blank" rel="noopener noreferrer" className="w-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-sm">
                                <Instagram size={16} /> Instagram
                            </a>
                        )}
                         {cleric.website && (
                            <a href={cleric.website} target="_blank" rel="noopener noreferrer" className="w-full bg-slate-700 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors text-sm">
                                <Globe size={16} /> Website Oficial
                            </a>
                        )}
                    </div>
                </section>
            )}

            {/* Upcoming Events */}
            <section>
              <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Calendar size={20} className="text-primary-600"/> Próximas Celebrações
              </h2>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                {upcomingEvents.length > 0 ? (
                    <ul className="space-y-3">
                      {upcomingEvents.map(event => <CelebrationListItem event={event} key={event.id} />)}
                    </ul>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-500">Nenhum evento futuro encontrado na agenda deste celebrante.</p>
                  </div>
                )}
              </div>
            </section>
            
             {/* Past Events History */}
            <section>
              <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                <History size={20} className="text-primary-600"/> Histórico de Celebrações Recentes
              </h2>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                {pastEvents.length > 0 ? (
                    <ul className="space-y-3">
                      {pastEvents.map(event => <CelebrationListItem event={event} key={event.id} />)}
                    </ul>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-slate-500">Nenhum histórico recente encontrado.</p>
                  </div>
                )}
              </div>
            </section>
        </div>
      </div>
    </div>
  );
};

export default ClericProfile;