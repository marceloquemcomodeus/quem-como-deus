
import React, { useState, useMemo } from 'react';
import EventCard from '../components/EventCard';
// Fix: Use data from DataContext instead of mockData
import { useData } from '../contexts/DataContext';
import { Filter, Check, MapPin, Loader2 } from 'lucide-react';
import { ChurchLocationType } from '../types';

// Haversine formula to calculate distance between two lat/lng points
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};


const Agenda: React.FC = () => {
  const { events: EVENTS, dioceses: DIOCESES, churchLocations: CHURCH_LOCATIONS, archdioceses: ARCHDIOCESES } = useData();
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedArchdiocese, setSelectedArchdiocese] = useState<string>('Todas');
  const [selectedDiocese, setSelectedDiocese] = useState<string>('Todas');
  const [selectedParish, setSelectedParish] = useState<string>('Todas');
  const [selectedCommunity, setSelectedCommunity] = useState<string>('Todas');
  const [findParishStatus, setFindParishStatus] = useState<'idle' | 'loading' | 'error'>('idle');


  const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

  // Agrupamento de Arquidioceses por Região
  const groupedArchs = useMemo(() => {
    const groups: Record<string, typeof ARCHDIOCESES> = {};
    ARCHDIOCESES.forEach(arch => {
        const region = arch.region || 'Outros';
        if (!groups[region]) groups[region] = [];
        groups[region].push(arch);
    });
    return Object.keys(groups).sort().map(region => ({
        region,
        archs: groups[region].sort((a, b) => a.name.localeCompare(b.name))
    }));
  }, [ARCHDIOCESES]);

  const diocesesInArchdiocese = useMemo(() => {
    if (selectedArchdiocese === 'Todas') return [];
    return DIOCESES.filter(d => d.archdioceseId === selectedArchdiocese).sort((a,b) => a.name.localeCompare(b.name));
  }, [selectedArchdiocese, DIOCESES]);

  const parishesInDiocese = useMemo(() => {
    if (selectedDiocese === 'Todas') return [];
    return CHURCH_LOCATIONS
      .filter(l => l.dioceseId === selectedDiocese && parishTypes.includes(l.type))
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [selectedDiocese, CHURCH_LOCATIONS]);

  const communitiesInParish = useMemo(() => {
    if (selectedParish === 'Todas') return [];
    return CHURCH_LOCATIONS
      .filter(l => l.parishId === selectedParish)
      .sort((a,b) => a.name.localeCompare(b.name));
  }, [selectedParish, CHURCH_LOCATIONS]);

  const filteredEvents = useMemo(() => {
    let events = EVENTS;

    // Filter by Type
    if (selectedTypes.length > 0) {
      events = events.filter(e => selectedTypes.includes(e.type));
    }
    
    // Filter by location hierarchy
    let locationIdsToFilter: string[] | null = null;

    if (selectedCommunity !== 'Todas') {
      locationIdsToFilter = [selectedCommunity];
    } else if (selectedParish !== 'Todas') {
      const communityIds = communitiesInParish.map(c => c.id);
      locationIdsToFilter = [selectedParish, ...communityIds];
    } else if (selectedDiocese !== 'Todas') {
      locationIdsToFilter = CHURCH_LOCATIONS
        .filter(loc => loc.dioceseId === selectedDiocese)
        .map(loc => loc.id);
    } else if (selectedArchdiocese !== 'Todas') {
      const dioceseIds = diocesesInArchdiocese.map(d => d.id);
      locationIdsToFilter = CHURCH_LOCATIONS
        .filter(loc => dioceseIds.includes(loc.dioceseId))
        .map(loc => loc.id);
    }

    if (locationIdsToFilter) {
      return events.filter(e => locationIdsToFilter!.includes(e.locationId));
    }

    return events;
  }, [selectedTypes, selectedArchdiocese, selectedDiocese, selectedParish, selectedCommunity, diocesesInArchdiocese, communitiesInParish, EVENTS, CHURCH_LOCATIONS]);

  const handleFindMyParish = () => {
    setFindParishStatus('loading');
    if (!navigator.geolocation) {
        alert('Geolocalização não é suportada por este navegador.');
        setFindParishStatus('error');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            const parishes = CHURCH_LOCATIONS.filter(loc => parishTypes.includes(loc.type));
            
            const closestParish = parishes
                .map(loc => ({
                    ...loc,
                    distance: calculateDistance(latitude, longitude, loc.lat, loc.lng)
                }))
                .sort((a, b) => a.distance - b.distance)[0];
            
            if (closestParish) {
                const diocese = DIOCESES.find(d => d.id === closestParish.dioceseId);
                if (diocese) {
                    setSelectedArchdiocese(diocese.archdioceseId);
                    setSelectedDiocese(diocese.id);
                    setSelectedParish(closestParish.id);
                    setSelectedCommunity('Todas');
                } else {
                    alert('Não foi possível encontrar a diocese para a paróquia mais próxima.');
                }
                setFindParishStatus('idle');
            } else {
                alert('Nenhuma paróquia encontrada nas proximidades.');
                setFindParishStatus('idle');
            }
        },
        () => {
            alert('Não foi possível obter sua localização. Verifique as permissões do navegador.');
            setFindParishStatus('error');
            setTimeout(() => setFindParishStatus('idle'), 2000);
        }
    );
  };

  const handleArchdioceseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedArchdiocese(e.target.value);
    setSelectedDiocese('Todas');
    setSelectedParish('Todas');
    setSelectedCommunity('Todas');
  };
  
  const handleDioceseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDiocese(e.target.value);
    setSelectedParish('Todas');
    setSelectedCommunity('Todas');
  };

  const handleParishChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedParish(e.target.value);
      setSelectedCommunity('Todas');
  };

  const handleTypeChange = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const eventTypes = ['Missa', 'Confissão', 'Adoração', 'Festa', 'Grupo de Oração', 'Retiro'];
  const selectStyle = "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-primary-500 focus:border-primary-500 disabled:bg-slate-50 disabled:cursor-not-allowed";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Agenda Diocesana</h1>
          <p className="text-slate-500 mt-1">Encontre celebrações e eventos espirituais.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filter */}
        <aside className="md:w-80 flex-shrink-0 space-y-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide flex items-center gap-2"><Filter size={14}/> Filtros de Localização</h3>
            <button 
                onClick={handleFindMyParish} 
                disabled={findParishStatus === 'loading'}
                className="w-full mb-4 flex items-center justify-center gap-2 text-sm bg-primary-50 text-primary-700 font-semibold px-4 py-2.5 rounded-lg hover:bg-primary-100 transition-colors disabled:bg-slate-200 disabled:cursor-wait"
            >
                {findParishStatus === 'loading' ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Buscando...
                    </>
                ) : (
                    <>
                        <MapPin className="w-4 h-4" /> Onde Estou?
                    </>
                )}
            </button>
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">1. Arquidiocese</label>
                  <select value={selectedArchdiocese} onChange={handleArchdioceseChange} className={selectStyle}>
                    <option value="Todas">Todas</option>
                    {groupedArchs.map(group => (
                        <optgroup key={group.region} label={`Região ${group.region}`}>
                            {group.archs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </optgroup>
                    ))}
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">2. Diocese</label>
                  <select value={selectedDiocese} onChange={handleDioceseChange} disabled={selectedArchdiocese === 'Todas'} className={selectStyle}>
                    <option value="Todas">Todas</option>
                    {diocesesInArchdiocese.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">3. Paróquia / Santuário</label>
                  <select value={selectedParish} onChange={handleParishChange} disabled={selectedDiocese === 'Todas'} className={selectStyle}>
                    <option value="Todas">Todas</option>
                    {parishesInDiocese.map(loc => (
                        <option key={loc.id} value={loc.id}>
                            {loc.name} ({loc.city}/{loc.state})
                        </option>
                    ))}
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1">4. Comunidade / Capela</label>
                  <select value={selectedCommunity} onChange={e => setSelectedCommunity(e.target.value)} disabled={selectedParish === 'Todas'} className={selectStyle}>
                    <option value="Todas">Todas</option>
                    {communitiesInParish.map(loc => (
                        <option key={loc.id} value={loc.id}>
                            {loc.name} ({loc.neighborhood || loc.city})
                        </option>
                    ))}
                  </select>
               </div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wide">Por Tipo</h3>
            <div className="space-y-2">
              {eventTypes.map(type => (
                <label key={type} className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selectedTypes.includes(type) ? 'bg-primary-600 border-primary-600' : 'border-slate-300 bg-white group-hover:border-primary-400'}`}>
                    {selectedTypes.includes(type) && <Check size={12} className="text-white" />}
                  </div>
                  <input 
                    type="checkbox"
                    className="hidden" 
                    checked={selectedTypes.includes(type)} 
                    onChange={() => handleTypeChange(type)} 
                  />
                  <span className={`text-sm ${selectedTypes.includes(type) ? 'text-primary-700 font-medium' : 'text-slate-600'}`}>{type}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main List */}
        <div className="flex-grow">
          <p className="text-sm text-slate-500 mb-4">Exibindo <strong>{filteredEvents.length}</strong> {filteredEvents.length === 1 ? 'evento' : 'eventos'}.</p>
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
              <p className="text-slate-500">Nenhum evento encontrado para este filtro.</p>
              <button 
                onClick={() => {
                  setSelectedTypes([]);
                  setSelectedArchdiocese('Todas');
                  setSelectedDiocese('Todas');
                  setSelectedParish('Todas');
                  setSelectedCommunity('Todas');
                }}
                className="mt-4 text-primary-600 font-medium hover:underline"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Agenda;
