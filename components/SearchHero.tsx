

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { ChurchLocation, ChurchLocationType } from '../types';

// Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

interface SearchHeroProps {
  onSearch: (query: string, parish: ChurchLocation | null) => void;
  status: 'idle' | 'searching' | 'success' | 'no_results';
}

const SearchHero: React.FC<SearchHeroProps> = ({ onSearch, status }) => {
  const { churchLocations: CHURCH_LOCATIONS } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [closestParish, setClosestParish] = useState<ChurchLocation | null>(null);

  const isSearchActive = searchQuery.length > 0 || !!closestParish;

  const handleFindMe = () => {
    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            const foundParish = CHURCH_LOCATIONS
                .filter(loc => parishTypes.includes(loc.type))
                .map(loc => ({ ...loc, distance: calculateDistance(latitude, longitude, loc.lat, loc.lng) }))
                .sort((a, b) => a.distance - b.distance)[0];
            
            if (foundParish) {
                setClosestParish(foundParish);
                setGeoStatus('success');
            } else {
                alert('Nenhuma paróquia encontrada nas proximidades.');
                setGeoStatus('error');
            }
        },
        () => {
            alert('Não foi possível obter sua localização.');
            setGeoStatus('error');
        }
    );
  };

  return (
    <>
      <div className="bg-white p-2 rounded-2xl shadow-xl max-w-3xl mx-auto flex flex-col items-center gap-2 transition-all focus-within:shadow-2xl focus-within:ring-2 focus-within:ring-gold-400/50">
        
        {/* Row 1: Search Input */}
        <div className="relative flex items-center w-full">
          <Search className="h-5 w-5 text-slate-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-11 pr-4 border bg-slate-50 border-slate-200 rounded-full text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            placeholder="O que você procura hoje?"
          />
        </div>

        {/* Row 2: Closest Parish Display Area */}
        <div className="relative w-full h-12 flex items-center pl-4 pr-4 bg-slate-50 rounded-full border border-slate-200">
            {geoStatus === 'loading' ? (
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                    <Loader2 size={16} className="animate-spin" />
                    Buscando...
                </div>
            ) : closestParish ? (
                <span className="font-medium text-slate-800 text-sm truncate" title={closestParish.name}>
                    {closestParish.name}
                </span>
            ) : (
                <span className="text-slate-400 text-sm">Paróquia mais próxima</span>
            )}
        </div>


        {/* Row 3: Action Buttons */}
        <div className="flex items-center gap-2 w-full">
          <button onClick={handleFindMe} disabled={geoStatus === 'loading'} className="h-12 flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 font-semibold px-4 rounded-full hover:bg-slate-200 transition-colors disabled:opacity-70">
            {geoStatus === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
            Onde Estou?
          </button>
          <button 
            onClick={() => onSearch(searchQuery, closestParish)}
            disabled={!isSearchActive || status === 'searching'} 
            className={`h-12 flex-1 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-primary-900 font-bold px-8 rounded-full transition-all duration-300 shadow-lg disabled:bg-gold-500/50 disabled:cursor-not-allowed disabled:shadow-none ${isSearchActive ? 'shadow-[0_0_15px_rgba(255,215,0,0.6)]' : ''}`}
          >
            {status === 'searching' ? (
                <>
                    <Loader2 size={16} className="animate-spin" />
                    Buscando...
                </>
            ) : (
                'Buscar'
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default SearchHero;