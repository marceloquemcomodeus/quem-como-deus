import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { User, MapPin, Award, Settings, Heart, BookHeart, Cross, Sparkles, Calendar } from 'lucide-react';
import { FavoriteItem, Event, UserProfile, UserBadge } from '../types';
import { Link } from 'react-router-dom';

const USER_MOCK: UserProfile = {
  // FIX: Added mock user ID to satisfy UserProfile type requirements.
  id: 'mock-user-id-12345',
  name: 'Peregrino Digital',
  email: 'peregrino@quemcomodeus.com',
  avatar: 'https://picsum.photos/200/200?random=100',
  badges: [
    { id: 'bd1', name: 'Madrugador', icon: '🌅', description: 'Participou de uma Missa às 6h.' },
    { id: 'bd2', name: 'Explorador de Catedrais', icon: '🏰', description: 'Visitou 3 catedrais diferentes.' },
  ],
  checkins: 12,
  favorites: ['l_fln_catedral', 'l_fln_saojose'],
};

const PrayerBook: React.FC = () => {
    const { dailyLiturgies: DAILY_LITURGIES, saintsOfTheDay: SAINTS_OF_THE_DAY } = useData();
    const [favorites, setFavorites] = useState<FavoriteItem[]>([]);

    useEffect(() => {
        try {
            const item = window.localStorage.getItem('qcd-favorites');
            setFavorites(item ? JSON.parse(item) : []);
        } catch (error) {
            console.error("Failed to load favorites from localStorage", error);
        }
    }, []);

    const getReadingText = (item: FavoriteItem): string => {
        const liturgy = DAILY_LITURGIES.find(l => l.date === item.date);
        if (!liturgy) return 'Leitura não encontrada.';
        const key = item.id.split('-').pop();
        switch (key) {
            case 'first': return liturgy.first_reading.text;
            case 'psalm': return liturgy.psalm.text;
            case 'second': return liturgy.second_reading?.text || '';
            case 'gospel': return liturgy.gospel.text;
            default: return '';
        }
    };

    const getSaintBio = (item: FavoriteItem): string => {
        // FIX: Find the SaintOfDay object by date, then find the specific SaintProfile inside the 'saints' array using the favorite item's ID.
        const saintOfTheDay = SAINTS_OF_THE_DAY.find(s => s.date === item.date);
        if (!saintOfTheDay) return 'Santo não encontrado.';

        const saintId = item.id.replace('saint-', '');
        const saintProfile = saintOfTheDay.saints.find(s => s.id === saintId);

        return saintProfile?.bio || 'Santo não encontrado.';
    };

    return (
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                <BookHeart className="text-primary-600" />
                Meu Livro de Orações
            </h2>
            {favorites.length > 0 ? (
                <ul className="space-y-4">
                    {favorites.map(item => (
                        <li key={item.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                            <div className="flex items-center gap-2 text-sm font-bold text-primary-800">
                                {item.type === 'saint' ? <Sparkles size={14} /> : <Cross size={14} />}
                                <span>{item.title} {item.reference && `- ${item.reference}`}</span>
                            </div>
                            <p className="text-sm text-slate-600 mt-2 line-clamp-3 italic">
                                {item.type === 'saint' ? getSaintBio(item) : getReadingText(item)}
                            </p>
                            <Link to={item.type === 'saint' ? '/santo-do-dia' : '/liturgia'} state={{ date: item.date }} className="text-xs font-bold text-primary-600 hover:underline mt-2 inline-block">
                                Ver completo &rarr;
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="text-center py-10">
                    <p className="text-slate-500">Você ainda não favoritou nenhuma leitura ou santo.</p>
                    <p className="text-sm text-slate-400 mt-1">Clique no ícone de coração nas páginas de Liturgia e Santo do Dia.</p>
                </div>
            )}
        </section>
    );
};

const MyEvents: React.FC = () => {
    const { events: EVENTS, churchLocations: CHURCH_LOCATIONS } = useData();
    const [checkedInEvents, setCheckedInEvents] = useState<Event[]>([]);

    useEffect(() => {
        try {
            const checkinIds: string[] = JSON.parse(window.localStorage.getItem('qcd-checkins') || '[]');
            const events = EVENTS.filter(event => checkinIds.includes(event.id));
            setCheckedInEvents(events);
        } catch (error) {
            console.error("Failed to load checked-in events", error);
        }
    }, [EVENTS]);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = date.toLocaleDateString('pt-BR', { day: 'numeric' });
        const month = date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
        return { day, month };
    };

    return (
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Calendar className="text-primary-600" />
                Meus Eventos Confirmados
            </h2>
            {checkedInEvents.length > 0 ? (
                <ul className="space-y-3">
                    {checkedInEvents.map(event => {
                        const location = CHURCH_LOCATIONS.find(l => l.id === event.locationId);
                        const { day, month } = formatDate(event.startTime);
                        return (
                            <li key={event.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-primary-200">
                                <div className="w-12 h-12 bg-primary-100 text-primary-700 rounded-lg flex flex-col items-center justify-center font-bold flex-shrink-0">
                                    <span className="text-xs uppercase">{month}</span>
                                    <span className="text-xl leading-none">{day}</span>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">{event.title}</h3>
                                    <p className="text-sm text-slate-500">{location?.name}</p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="text-center py-10">
                    <p className="text-slate-500">Você ainda não confirmou presença em nenhum evento.</p>
                    <p className="text-sm text-slate-400 mt-1">Clique em "Eu vou" nos eventos da agenda para adicioná-los aqui.</p>
                </div>
            )}
        </section>
    );
};


const Passport: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header Profile */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-8 flex flex-col md:flex-row items-center gap-8">
        <div className="w-32 h-32 rounded-full border-4 border-gold-100 p-1 relative">
           <img src={USER_MOCK.avatar} alt={USER_MOCK.name} className="w-full h-full rounded-full object-cover" />
           <div className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full border-2 border-white">
             <User className="w-4 h-4" />
           </div>
        </div>
        <div className="flex-grow text-center md:text-left">
           <h1 className="text-3xl font-serif font-bold text-slate-900">{USER_MOCK.name}</h1>
           <p className="text-slate-500 mb-4">{USER_MOCK.email}</p>
           <div className="flex flex-wrap gap-4 justify-center md:justify-start">
             <div className="bg-primary-50 px-4 py-2 rounded-lg flex items-center gap-2">
                <MapPin className="text-primary-600 w-5 h-5" />
                <div>
                   <span className="block text-xl font-bold text-primary-900">{USER_MOCK.checkins}</span>
                   <span className="text-xs text-primary-700 uppercase font-bold">Peregrinações</span>
                </div>
             </div>
             <div className="bg-gold-50 px-4 py-2 rounded-lg flex items-center gap-2">
                <Award className="text-gold-600 w-5 h-5" />
                <div>
                   <span className="block text-xl font-bold text-gold-900">{USER_MOCK.badges.length}</span>
                   <span className="text-xs text-gold-700 uppercase font-bold">Insígnias</span>
                </div>
             </div>
           </div>
        </div>
        <div className="flex-shrink-0">
          <Link to="/passaporte/configuracoes" className="border border-slate-300 text-slate-600 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-50 transition-colors">
            <Settings className="w-4 h-4" />
            Configurações
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="md:col-span-2 space-y-8">
           <PrayerBook />
           <MyEvents />
           <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                 <MapPin className="text-primary-500" />
                 Meu Rastro
              </h2>
              <div className="relative border-l-2 border-primary-100 ml-3 space-y-6 pb-2">
                 <div className="ml-6 relative">
                    <div className="absolute -left-[31px] bg-primary-500 w-4 h-4 rounded-full border-2 border-white shadow"></div>
                    <span className="text-xs text-slate-400 font-mono">22 Out, 2023</span>
                    <h4 className="font-bold text-slate-800">Missa Solene</h4>
                    <p className="text-sm text-slate-600">Catedral Metropolitana</p>
                 </div>
                 <div className="ml-6 relative">
                    <div className="absolute -left-[31px] bg-primary-500 w-4 h-4 rounded-full border-2 border-white shadow"></div>
                    <span className="text-xs text-slate-400 font-mono">15 Out, 2023</span>
                    <h4 className="font-bold text-slate-800">Grupo de Oração</h4>
                    <p className="text-sm text-slate-600">Paróquia São Miguel</p>
                 </div>
              </div>
           </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
           <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-serif font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Award className="text-gold-500" />
                Minhas Conquistas
              </h2>
              <div className="grid grid-cols-1 gap-4">
                {USER_MOCK.badges.map(badge => (
                  <div key={badge.id} className="border border-slate-100 rounded-lg p-4 flex items-center gap-4 bg-slate-50/50">
                     <div className="text-4xl">{badge.icon}</div>
                     <div>
                        <h4 className="font-bold text-slate-800">{badge.name}</h4>
                        <p className="text-xs text-slate-500">{badge.description}</p>
                     </div>
                  </div>
                ))}
              </div>
           </section>
        </div>
      </div>
    </div>
  );
};

export default Passport;