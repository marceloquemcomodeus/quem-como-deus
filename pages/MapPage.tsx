
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, Autocomplete as GoogleAutocomplete } from '@react-google-maps/api';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { ChurchLocation as Location, ChurchLocationType } from '../types';
import { Filter, Search, Navigation, Eye, MapPin, Loader2, AlertTriangle } from 'lucide-react';

// Map container style
const containerStyle = {
  width: '100%',
  height: '100%',
};

// Map custom style (Retro/Religious)
const mapStyles = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#e0f2fe' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#075985' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#a5d8f3' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry.fill', stylers: [{ color: '#f8fafc' }] },
  { featureType: 'landscape.natural', elementType: 'geometry.fill', stylers: [{ color: '#f1f5f9' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#0c4a6e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#ffffff' }] },
];

const getMarkerIcon = (type: Location['type']) => {
  const commonAttrs = `xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
  const iconPaths = { 'Catedral': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/><path d="M12 18v-5.228a2 2 0 0 0-1.12-1.788L8 9.243V5l4-2 4 2v4.243l-2.88 1.745a2 2 0 0 0-1.12 1.788V18Z"/>`, 'Santuário': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="m18 18-6-13-6 13"/><path d="M12 18v-5"/>`, 'Paróquia': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/>`, 'Capela': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/>`, 'Comunidade': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/>`, 'Basílica': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/><path d="M12 18v-5.228a2 2 0 0 0-1.12-1.788L8 9.243V5l4-2 4 2v4.243l-2.88 1.745a2 2 0 0 0-1.12 1.788V18Z"/>`, 'Reitoria': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/>`, 'Instituição': `<path d="M4 22h16"/><path d="M2 11.2v4.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4.8a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M18 18V5l-6-3-6 3v13"/>` };
  const colors = { 'Catedral': '#ca8a04', 'Santuário': '#eab308', 'Paróquia': '#0284c7', 'Capela': '#0ea5e9', 'Comunidade': '#0ea5e9', 'Basílica': '#ca8a04', 'Reitoria': '#0284c7', 'Instituição': '#0284c7' };
  const color = colors[type] || '#0284c7';
  const iconPath = iconPaths[type] || iconPaths['Paróquia'];
  const svg = `<svg ${commonAttrs}><circle cx="12" cy="12" r="12" fill="${color}" opacity="0.9"/><g transform="scale(0.65) translate(5.5, 5.5)">${iconPath}</g></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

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

// Define libraries outside the component to prevent re-renders and loader errors
const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];

const MapPage: React.FC = () => {
  const { churchLocations: CHURCH_LOCATIONS, dioceses: DIOCESES, archdioceses: ARCHDIOCESES } = useData();
  
  // Use correct API key logic matching other components
  const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';

  const [map, setMap] = useState<any | null>(null);
  const [center, setCenter] = useState({ lat: -14.2350, lng: -51.9253 }); // Brazil center
  const [zoom, setZoom] = useState(4);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [autocomplete, setAutocomplete] = useState<any | null>(null);
  const [findMeStatus, setFindMeStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  // Filter states
  const [selectedArchdiocese, setSelectedArchdiocese] = useState<string>('Todas');
  const [selectedDiocese, setSelectedDiocese] = useState('Todas');
  const [selectedParish, setSelectedParish] = useState('Todas');
  const [selectedCommunity, setSelectedCommunity] = useState('Todas');

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
    libraries: libraries,
    language: 'pt-BR' // FIX: FORÇA PT-BR
  });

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

  const isInitialState = useMemo(() =>
    selectedArchdiocese === 'Todas' &&
    selectedDiocese === 'Todas' &&
    selectedParish === 'Todas' &&
    selectedCommunity === 'Todas',
    [selectedArchdiocese, selectedDiocese, selectedParish, selectedCommunity]
  );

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

  const filteredLocations = useMemo(() => {
    if (isInitialState) return [];
    if (selectedCommunity !== 'Todas') return CHURCH_LOCATIONS.filter(l => l.id === selectedCommunity);
    if (selectedParish !== 'Todas') return CHURCH_LOCATIONS.filter(l => l.id === selectedParish || l.parishId === selectedParish);
    if (selectedDiocese !== 'Todas') return CHURCH_LOCATIONS.filter(l => l.dioceseId === selectedDiocese);
    if (selectedArchdiocese !== 'Todas') {
        const dioceseIds = diocesesInArchdiocese.map(d => d.id);
        return CHURCH_LOCATIONS.filter(l => dioceseIds.includes(l.dioceseId));
    }
    return [];
  }, [isInitialState, selectedArchdiocese, selectedDiocese, selectedParish, selectedCommunity, diocesesInArchdiocese, CHURCH_LOCATIONS]);

  const onMapLoad = useCallback((mapInstance: any) => setMap(mapInstance), []);
  const onUnmount = useCallback(() => setMap(null), []);
  const onAutocompleteLoad = (ac: any) => setAutocomplete(ac);

  useEffect(() => {
    if (filteredLocations.length > 0 && map) {
      const bounds = new (window as any).google.maps.LatLngBounds();
      filteredLocations.forEach(loc => bounds.extend({ lat: loc.lat, lng: loc.lng }));
      map.fitBounds(bounds);
      if (filteredLocations.length === 1) {
          map.setZoom(15);
      }
    } else if (map && isInitialState) {
        map.panTo(center);
        map.setZoom(zoom);
    }
  }, [filteredLocations, map, isInitialState, center, zoom]);

  const onPlaceChanged = () => {
    if (autocomplete !== null) {
      const place = autocomplete.getPlace();
      const location = place.geometry?.location;
      if (location) {
        const newCenter = { lat: location.lat(), lng: location.lng() };
        if (map) {
            map.panTo(newCenter);
            map.setZoom(14);
        }
      }
    }
  };

  const handleFindMe = () => {
    setFindMeStatus('loading');
    if (!navigator.geolocation) {
        alert('Geolocalização não é suportada por este navegador.');
        setFindMeStatus('error');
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
            } else {
                alert('Nenhuma paróquia encontrada nas proximidades.');
            }
            setFindMeStatus('idle');
        },
        () => {
            alert('Não foi possível obter sua localização. Verifique as permissões do navegador.');
            setFindMeStatus('error');
            setTimeout(() => setFindMeStatus('idle'), 3000);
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
  }
  const handleParishChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedParish(e.target.value);
      setSelectedCommunity('Todas');
  }

  // Handle missing API key
  if (!apiKey) {
    return (
      <div className="flex w-full h-[calc(100vh-64px)] items-center justify-center text-center p-4">
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200">
          <h1 className="text-2xl font-serif font-bold text-slate-800">Mapa Indisponível</h1>
          <p className="text-slate-500 mt-2">A chave de API para o mapa não está configurada.</p>
        </div>
      </div>
    );
  }

  // Handle loading error
  if (loadError) {
    return (
      <div className="flex w-full h-[calc(100vh-64px)] items-center justify-center text-center p-4 bg-slate-50">
        <div className="bg-white p-8 rounded-xl shadow-md border border-slate-200 max-w-lg">
           <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4"/>
          <h1 className="text-2xl font-serif font-bold text-red-800">Erro ao Carregar o Mapa</h1>
          <p className="text-slate-600 mt-4 text-left space-y-2">
            Ocorreu um error ao tentar carregar a API do Google Maps. Isso geralmente acontece por um dos seguintes motivos:
          </p>
          <ul className="text-slate-500 mt-2 text-left list-disc list-inside space-y-1">
              <li>A chave de API fornecida é inválida ou foi digitada incorretamente.</li>
              <li>A chave de API não tem a "Maps JavaScript API" ativada no painel do Google Cloud.</li>
              <li>A chave de API possui restrições (de site ou IP) que impedem o uso neste ambiente.</li>
              <li>O projeto associado à chave não possui uma conta de faturamento ativa.</li>
          </ul>
           <p className="text-slate-600 mt-4 text-left">
            Por favor, verifique as configurações da sua chave de API no <a href="https://console.cloud.google.com/google/maps-apis/credentials" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline font-semibold">Google Cloud Console</a> e tente novamente.
          </p>
        </div>
      </div>
    );
  }

  // Handle loading state
  if (!isLoaded) {
    return (
      <div className="flex w-full h-[calc(100vh-64px)] items-center justify-center text-center p-4">
        <div className="flex items-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-lg font-medium">Carregando mapa...</span>
        </div>
      </div>
    );
  }
  
  const selectStyle = "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-primary-500 focus:border-primary-500 disabled:bg-slate-50 disabled:cursor-not-allowed";

  return (
    <div className="flex w-full h-[calc(100vh-64px)] overflow-hidden">
      <aside className="w-full md:w-96 bg-white border-r border-slate-200 flex flex-col z-10">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-xl font-serif font-bold text-slate-800 flex items-center gap-2"><Filter className="w-5 h-5 text-primary-600" /> Explorar o Mapa</h2>
          <div className="relative mt-4 flex gap-2 items-center">
             <div className="relative flex-grow">
                 <Search className="w-4 h-4 text-slate-400 absolute top-1/2 left-3 -translate-y-1/2 z-10 pointer-events-none" />
                <GoogleAutocomplete onLoad={onAutocompleteLoad} onPlaceChanged={onPlaceChanged}>
                  <input type="text" placeholder="Buscar por cidade, endereço..." className="w-full pl-9 pr-3 py-2 border bg-white border-slate-300 rounded-lg text-sm focus:ring-primary-500 focus:border-primary-500" />
                </GoogleAutocomplete>
             </div>
             <button
                onClick={handleFindMe}
                disabled={findMeStatus === 'loading'}
                title="Encontrar minha localização"
                className="p-2.5 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors disabled:bg-slate-200 disabled:cursor-wait flex-shrink-0"
            >
                {findMeStatus === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <MapPin className="w-5 h-5" />
                )}
            </button>
          </div>
        </div>
        
        <div className="p-4 space-y-4 border-b border-slate-200">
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

        <div className="flex-grow overflow-y-auto p-2 custom-scrollbar">
          {isInitialState ? (
            <div className="p-6 text-center text-slate-500 mt-10">
                <Filter className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h4 className="font-semibold text-slate-700 text-lg">Comece sua busca</h4>
                <p className="text-sm mt-1">Selecione uma Arquidiocese ou use a busca para encontrar locais no mapa.</p>
            </div>
          ) : filteredLocations.length > 0 ? (
            <div className="space-y-2">
                {filteredLocations.map(location => (
                <div key={location.id} className="block p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => { setSelectedLocation(location); map?.panTo({ lat: location.lat, lng: location.lng }); }}>
                    <h4 className="font-bold text-slate-800">{location.name}</h4>
                    <p className="text-sm text-slate-500">{location.type} - {DIOCESES.find(d => d.id === location.dioceseId)?.name}</p>
                </div>
                ))}
            </div>
          ) : (
            <div className="p-6 text-center text-slate-500 mt-10">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h4 className="font-semibold text-slate-700 text-lg">Nenhum resultado</h4>
                <p className="text-sm mt-1">Não encontramos locais para os filtros selecionados.</p>
            </div>
          )}
        </div>
      </aside>

      <main className="hidden md:block flex-grow h-full">
        <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={zoom} onLoad={onMapLoad} onUnmount={onUnmount} options={{ styles: mapStyles, disableDefaultUI: true, zoomControl: true }}>
          {filteredLocations.map(location => (
            <Marker key={location.id} position={{ lat: location.lat, lng: location.lng }} onClick={() => setSelectedLocation(location)} icon={{ url: getMarkerIcon(location.type), scaledSize: new (window as any).google.maps.Size(36, 36) }} />
          ))}

          {selectedLocation && (
            <InfoWindow position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }} onCloseClick={() => setSelectedLocation(null)}>
              <div className="p-1 font-sans max-w-xs">
                <h4 className="font-bold text-base mb-1 text-slate-900">{selectedLocation.name}</h4>
                <p className="text-sm text-slate-600 mb-3">
                  {selectedLocation.type} - {(() => {
                    const d = DIOCESES.find(dio => dio.id === selectedLocation.dioceseId);
                    return d ? <Link to={`/diocese/${d.id}`} className="text-primary-600 hover:underline font-bold">{d.name}</Link> : 'N/A';
                  })()}
                </p>
                <div className="flex flex-col space-y-2">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.lat},${selectedLocation.lng}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600 transition-colors">
                    <Navigation size={14} /> Como Chegar
                  </a>
                  <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${selectedLocation.lat},${selectedLocation.lng}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-sm bg-slate-500 text-white px-3 py-1.5 rounded-md hover:bg-slate-600 transition-colors">
                    <Eye size={14} /> Ver Fachada
                  </a>
                </div>
                <Link to={`/comunidades/${selectedLocation.id}`} className="text-primary-600 font-semibold text-xs mt-3 inline-block hover:underline">Ver horários e eventos &rarr;</Link>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </main>
    </div>
  );
};

export default MapPage;
