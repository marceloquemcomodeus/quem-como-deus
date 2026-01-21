import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { ChurchLocation as Location } from '../types';
import { MapPin, Loader, Map, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

type Status = 'idle' | 'loading' | 'success' | 'error';

interface LocationWithDistance extends Location {
  distance: number;
}

// Haversine formula with safety checks
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 999999;
  
  try {
    const R = 6371; // Radius of the Earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return isNaN(distance) ? 999999 : distance;
  } catch (e) {
    return 999999;
  }
};

const NearbySearch: React.FC = () => {
  const { churchLocations: LOCATIONS } = useData();
  const [status, setStatus] = useState<Status>('idle');
  const [nearbyLocations, setNearbyLocations] = useState<LocationWithDistance[]>([]);

  const handleDetectLocation = () => {
    setStatus('loading');
    
    if (!navigator.geolocation) {
      setStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Filter locations that actually have valid coordinates first
          const validLocations = LOCATIONS.filter(loc => 
            typeof loc.lat === 'number' && 
            typeof loc.lng === 'number' && 
            loc.lat !== 0 && 
            loc.lng !== 0
          );

          const locationsWithDistance = validLocations.map(loc => ({
            ...loc,
            distance: calculateDistance(latitude, longitude, loc.lat, loc.lng)
          })).sort((a, b) => a.distance - b.distance);

          setNearbyLocations(locationsWithDistance.slice(0, 3));
          setStatus('success');
        } catch (err) {
          console.error("Nearby Search Error:", err);
          setStatus('error');
        }
      },
      (error) => {
        console.warn("Geolocation permission error:", error);
        setStatus('error');
      },
      { timeout: 10000 }
    );
  };

  const renderContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="w-full flex flex-col md:flex-row items-center justify-center gap-4 py-4">
             <Loader className="w-8 h-8 animate-spin text-gold-400" />
             <div className="text-center md:text-left">
                <h2 className="text-xl font-serif font-bold text-white">Localizando...</h2>
                <p className="text-primary-200 text-sm">Aguarde enquanto buscamos as paróquias mais próximas.</p>
             </div>
          </div>
        );

      case 'idle':
        return (
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex items-center gap-4">
                <div className="relative w-12 h-12 flex-shrink-0">
                    <div className="absolute inset-0 bg-primary-600 rounded-full animate-ping opacity-50"></div>
                    <MapPin className="w-12 h-12 text-gold-400 relative" />
                </div>
                <div>
                    <h2 className="text-xl font-serif font-bold text-white">Encontrar Missas Agora</h2>
                    <p className="text-primary-200 text-sm">Use sua localização para ver celebrações próximas.</p>
                </div>
            </div>
            <button
                onClick={handleDetectLocation}
                className="bg-gold-500 text-primary-900 font-bold py-2.5 px-5 rounded-lg shadow-lg hover:bg-gold-400 transition-all flex items-center justify-center gap-2 flex-shrink-0 w-full md:w-auto active:scale-95"
            >
                Usar minha localização
            </button>
        </div>
        );

      case 'success':
        return (
          <div className="w-full text-left">
            <div className="flex justify-between items-end mb-4">
               <h2 className="text-xl font-serif font-bold text-white">Resultados Próximos:</h2>
               <button onClick={() => setStatus('idle')} className="text-xs text-primary-300 hover:text-white underline">Nova Busca</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {nearbyLocations.length > 0 ? nearbyLocations.map(loc => {
                const firstTime = loc.massSchedule?.[0]?.times?.[0];
                return (
                  <Link key={loc.id} to={`/comunidades/${loc.id}`} className="bg-primary-900/50 p-3 rounded-lg flex justify-between items-center gap-2 transition-colors hover:bg-primary-900 group border border-white/5">
                      <div className="flex-grow overflow-hidden">
                          <h4 className="font-semibold text-white text-sm truncate group-hover:text-gold-300">{loc.name}</h4>
                          <p className="text-xs text-primary-200">
                             {firstTime ? `Missa às ${firstTime}` : 'Ver horários'} • <span className="font-semibold text-gold-400">~{loc.distance.toFixed(1)} km</span>
                          </p>
                      </div>
                      <div className="flex-shrink-0 text-xs bg-primary-600 text-white p-2 rounded-md group-hover:bg-primary-500">
                          <Map size={14} />
                      </div>
                  </Link>
                );
              }) : (
                <p className="text-primary-200 col-span-full py-4 text-center italic">Nenhum local cadastrado com coordenadas válidas próximo a você.</p>
              )}
            </div>
          </div>
        );

      case 'error':
        return (
          <div className="w-full flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div className="flex items-center gap-4">
                <AlertTriangle className="w-10 h-10 text-red-400 flex-shrink-0" />
                <div>
                    <h2 className="text-xl font-serif font-bold text-white">Erro de Localização</h2>
                    <p className="text-primary-200 text-sm">Não foi possível obter sua localização. Verifique as permissões do navegador.</p>
                </div>
            </div>
            <button onClick={handleDetectLocation} className="bg-gold-500 text-primary-900 font-bold py-2.5 px-5 rounded-lg flex-shrink-0 w-full md:w-auto hover:bg-gold-400 transition-colors">
                Tentar Novamente
            </button>
        </div>
        );
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary-900 to-primary-800 rounded-2xl p-6 md:p-8 transition-all duration-500 overflow-hidden shadow-2xl">
      {renderContent()}
    </div>
  );
};

export default NearbySearch;