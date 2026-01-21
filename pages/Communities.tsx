
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { 
  MapPin, ArrowRight, ChevronRight, Building2, Church, 
  Users, Globe, Map, Compass, Info, Search, Filter,
  ChevronDown, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Archdiocese, Diocese, ChurchLocation, ChurchLocationType } from '../types';

type Region = 'Norte' | 'Nordeste' | 'Centro-Oeste' | 'Sudeste' | 'Sul';
const regions: Region[] = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

// Haversine formula to calculate distance
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const Breadcrumbs: React.FC<{ 
  path: { label: string, onClick: () => void }[] 
}> = ({ path }) => (
  <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500 mb-6 bg-white/80 backdrop-blur p-3 rounded-xl border border-slate-200 shadow-sm">
    <button onClick={path[0].onClick} className="hover:text-primary-600 font-bold flex items-center gap-1 transition-colors">
      <Globe size={14} /> Brasil
    </button>
    {path.slice(1).map((item, idx) => (
      <React.Fragment key={idx}>
        <ChevronRight size={14} className="text-slate-300" />
        <button 
          onClick={item.onClick} 
          className={`hover:text-primary-600 transition-colors ${idx === path.length - 2 ? 'text-primary-700 font-bold' : ''}`}
        >
          {item.label}
        </button>
      </React.Fragment>
    ))}
  </nav>
);

const ExplorerCard: React.FC<{
  title: string;
  subtitle?: string;
  count?: number;
  countLabel?: string;
  onClick: () => void;
  icon: React.ReactNode;
  color?: string;
}> = ({ title, subtitle, count, countLabel, onClick, icon, color = "bg-primary-50 text-primary-600" }) => (
  <motion.button
    whileHover={{ y: -4, shadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
    onClick={onClick}
    className="w-full text-left bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 transition-all group"
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${color} group-hover:bg-primary-600 group-hover:text-white`}>
      {icon}
    </div>
    <div className="flex-grow min-w-0">
      <h3 className="font-bold text-slate-900 group-hover:text-primary-700 transition-colors truncate">{title}</h3>
      {subtitle && <p className="text-xs text-slate-400 font-medium truncate uppercase tracking-tighter">{subtitle}</p>}
    </div>
    {count !== undefined && (
      <div className="text-right">
        <span className="block text-lg font-black text-slate-700 leading-none">{count}</span>
        <span className="text-[10px] font-bold text-slate-400 uppercase">{countLabel}</span>
      </div>
    )}
    <ChevronRight size={18} className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
  </motion.button>
);

const Communities: React.FC = () => {
  const { archdioceses, dioceses, churchLocations } = useData();
  const navigate = useNavigate();

  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [activeArch, setActiveArch] = useState<Archdiocese | null>(null);
  const [activeDio, setActiveDio] = useState<Diocese | null>(null);
  const [activeParish, setActiveParish] = useState<ChurchLocation | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const resetToBrasil = () => { setSelectedRegion(null); setActiveArch(null); setActiveDio(null); setActiveParish(null); };
  const resetToRegion = () => { setActiveArch(null); setActiveDio(null); setActiveParish(null); };
  const resetToArch = () => { setActiveDio(null); setActiveParish(null); };
  const resetToDio = () => { setActiveParish(null); };

  // Agrupamento de Arquidioceses por Região
  const groupedArchs = useMemo(() => {
    // Filtra primeiro pela região selecionada (se houver)
    const filtered = selectedRegion ? archdioceses.filter(a => a.region === selectedRegion) : archdioceses;
    
    const groups: Record<string, typeof archdioceses> = {};
    filtered.forEach(arch => {
        const region = arch.region || 'Outros';
        if (!groups[region]) groups[region] = [];
        groups[region].push(arch);
    });
    
    return Object.keys(groups).sort().map(region => ({
        region,
        archs: groups[region].sort((a, b) => a.name.localeCompare(b.name))
    }));
  }, [archdioceses, selectedRegion]);

  const availableArchs = useMemo(() => {
    return (selectedRegion ? archdioceses.filter(a => a.region === selectedRegion) : archdioceses)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [archdioceses, selectedRegion]);

  const availableDios = useMemo(() => {
    return (activeArch ? dioceses.filter(d => d.archdioceseId === activeArch.id) : [])
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [dioceses, activeArch]);

  const availableParishes = useMemo(() => {
    return (activeDio ? churchLocations.filter(l => l.dioceseId === activeDio.id && parishTypes.includes(l.type)) : [])
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [churchLocations, activeDio]);

  const handleFindMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocalização não suportada.');
      return;
    }

    setGeoStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Find closest parish
        const closest = churchLocations
          .filter(loc => parishTypes.includes(loc.type))
          .map(loc => ({ ...loc, dist: calculateDistance(latitude, longitude, loc.lat, loc.lng) }))
          .sort((a, b) => a.dist - b.dist)[0];

        if (closest) {
          const dio = dioceses.find(d => d.id === closest.dioceseId);
          const arch = dio ? archdioceses.find(a => a.id === dio.archdioceseId) : null;

          if (arch && dio) {
            setSelectedRegion(arch.region as Region);
            setActiveArch(arch);
            setActiveDio(dio);
            setActiveParish(closest);
            setGeoStatus('success');
            setTimeout(() => setGeoStatus('idle'), 3000);
          }
        } else {
          setGeoStatus('error');
          alert('Nenhum local próximo encontrado.');
        }
      },
      () => {
        setGeoStatus('error');
        alert('Erro ao obter localização. Verifique as permissões.');
      }
    );
  };

  const handleArchSelect = (id: string) => {
    if (!id) { resetToRegion(); return; }
    const arch = archdioceses.find(a => a.id === id);
    if (arch) {
      setSelectedRegion(arch.region as Region);
      setActiveArch(arch);
      setActiveDio(null);
      setActiveParish(null);
    }
  };

  const handleDioSelect = (id: string) => {
    if (!id) { resetToArch(); return; }
    const dio = dioceses.find(d => d.id === id);
    if (dio) {
      setActiveDio(dio);
      setActiveParish(null);
    }
  };

  const handleParishSelect = (id: string) => {
      if (!id) { resetToDio(); return; }
      const parish = churchLocations.find(l => l.id === id);
      if (parish) setActiveParish(parish);
  }

  const breadcrumbPath = useMemo(() => {
    const path = [{ label: 'Brasil', onClick: resetToBrasil }];
    if (selectedRegion) path.push({ label: selectedRegion, onClick: resetToRegion });
    if (activeArch) path.push({ label: activeArch.name, onClick: resetToArch });
    if (activeDio) path.push({ label: activeDio.name, onClick: resetToDio });
    if (activeParish) path.push({ label: activeParish.name, onClick: () => {} });
    return path;
  }, [selectedRegion, activeArch, activeDio, activeParish]);

  const viewMode = useMemo(() => {
    if (activeParish) return 'communities';
    if (activeDio) return 'parishes';
    if (activeArch) return 'dioceses';
    return 'archdioceses';
  }, [activeArch, activeDio, activeParish]);

  const selectStyle = "appearance-none w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm transition-all";

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <div className="bg-primary-900 pt-16 pb-24 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-center gap-5">
               <div className="bg-gold-500 p-4 rounded-3xl shadow-2xl shadow-gold-500/20 rotate-3">
                  <Compass className="text-primary-900 w-10 h-10" />
               </div>
               <div>
                  <h1 className="text-4xl md:text-5xl font-serif font-bold leading-tight">Territórios da Fé</h1>
                  <p className="text-primary-200 mt-1 text-lg">Navegador das Comunidades e Dioceses do Brasil</p>
               </div>
            </div>
            <Link to="/mapa" className="bg-white/10 hover:bg-white/20 backdrop-blur px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all border border-white/10 self-start md:self-auto">
               <MapPin size={20} className="text-gold-400" /> Abrir Mapa da Fé
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <Breadcrumbs path={breadcrumbPath} />

        <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div className="flex items-center gap-2 text-primary-900">
                    <Filter size={18} className="text-gold-600" />
                    <h3 className="font-bold uppercase tracking-widest text-xs">Salto Rápido Territorial</h3>
                </div>
                
                <button 
                  onClick={handleFindMe}
                  disabled={geoStatus === 'loading'}
                  className="flex items-center gap-2 bg-primary-50 text-primary-700 hover:bg-primary-100 px-5 py-2.5 rounded-2xl font-bold text-sm transition-all border border-primary-100 disabled:opacity-50"
                >
                  {geoStatus === 'loading' ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <MapPin size={16} className="text-gold-600" />
                  )}
                  {geoStatus === 'loading' ? 'Localizando...' : 'Onde Estou?'}
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                    <select 
                        value={selectedRegion || ''} 
                        onChange={(e) => { setSelectedRegion(e.target.value as Region || null); resetToRegion(); }}
                        className={selectStyle}
                    >
                        <option value="">Brasil (Todas as Regiões)</option>
                        {regions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select 
                        value={activeArch?.id || ''} 
                        onChange={(e) => handleArchSelect(e.target.value)}
                        className={selectStyle}
                    >
                        <option value="">Arquidiocese (Província)</option>
                        {groupedArchs.map(group => (
                            <optgroup key={group.region} label={`Região ${group.region}`}>
                                {group.archs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </optgroup>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select 
                        disabled={!activeArch}
                        value={activeDio?.id || ''} 
                        onChange={(e) => handleDioSelect(e.target.value)}
                        className={`${selectStyle} disabled:bg-slate-50 disabled:text-slate-400`}
                    >
                        <option value="">Diocese (Circunscrição)</option>
                        {availableDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
                <div className="relative">
                    <select 
                        disabled={!activeDio}
                        value={activeParish?.id || ''} 
                        onChange={(e) => handleParishSelect(e.target.value)}
                        className={`${selectStyle} disabled:bg-slate-50 disabled:text-slate-400`}
                    >
                        <option value="">Paróquia / Santuário</option>
                        {availableParishes.map(p => (
                            <option key={p.id} value={p.id}>
                                {p.name} ({p.city}/{p.state})
                            </option>
                        ))}
                    </select>
                    <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
            </div>
        </div>

        <AnimatePresence mode="wait">
          {viewMode === 'archdioceses' && (
            <motion.div 
              key="archs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {availableArchs.map(arch => (
                <ExplorerCard
                  key={arch.id}
                  title={arch.name}
                  subtitle={`${arch.region} • ${arch.state}`}
                  count={dioceses.filter(d => d.archdioceseId === arch.id).length}
                  countLabel="Dioceses"
                  icon={<Building2 size={24} />}
                  onClick={() => handleArchSelect(arch.id)}
                />
              ))}
            </motion.div>
          )}

          {viewMode === 'dioceses' && activeArch && (
            <motion.div 
              key="dios" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <span className="text-xs font-black uppercase text-gold-600 tracking-widest">Sede Metropolitana</span>
                  <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">{activeArch.name}</h2>
                  <Link to={`/arquidiocese/${activeArch.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:underline mt-2">
                    Ver Perfil Completo da Arquidiocese <ArrowRight size={14} />
                  </Link>
                </div>
                <div className="bg-primary-50 px-6 py-4 rounded-2xl text-center min-w-[150px]">
                  <span className="block text-3xl font-black text-primary-700">{availableDios.length}</span>
                  <span className="text-xs font-bold text-primary-500 uppercase">Dioceses Sufragâneas</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableDios.map(dio => (
                  <ExplorerCard
                    key={dio.id} title={dio.name} icon={<Map size={24} />} color="bg-gold-50 text-gold-600"
                    count={churchLocations.filter(l => l.dioceseId === dio.id && parishTypes.includes(l.type)).length}
                    countLabel="Paróquias" onClick={() => handleDioSelect(dio.id)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {viewMode === 'parishes' && activeDio && (
            <motion.div 
              key="parishes" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
               <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <span className="text-xs font-black uppercase text-primary-600 tracking-widest">Circunscrição Diocesana</span>
                  <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">{activeDio.name}</h2>
                  <Link to={`/diocese/${activeDio.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:underline mt-2">
                    Ver Perfil Completo da Diocese <ArrowRight size={14} />
                  </Link>
                </div>
                <div className="bg-gold-50 px-6 py-4 rounded-2xl text-center min-w-[150px]">
                  <span className="block text-3xl font-black text-gold-700">{availableParishes.length}</span>
                  <span className="text-xs font-bold text-gold-500 uppercase">Paróquias e Sedes</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableParishes.map(parish => (
                  <ExplorerCard
                    key={parish.id} title={parish.name} subtitle={parish.city} icon={<Church size={24} />} color="bg-blue-50 text-blue-600"
                    count={churchLocations.filter(l => l.parishId === parish.id).length}
                    countLabel="Comunidades" onClick={() => handleParishSelect(parish.id)}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {viewMode === 'communities' && activeParish && (
            <motion.div 
              key="communities" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
               <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <span className="text-xs font-black uppercase text-blue-600 tracking-widest">Território Paroquial</span>
                  <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">{activeParish.name}</h2>
                  <Link to={`/comunidades/${activeParish.id}`} className="inline-flex items-center gap-1 text-sm font-bold text-primary-600 hover:underline mt-2">
                    Ver Detalhes da Paróquia Principal <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {churchLocations.filter(l => l.parishId === activeParish.id).map(comm => (
                  <ExplorerCard
                    key={comm.id} title={comm.name} subtitle={comm.neighborhood || comm.city}
                    icon={<Users size={24} />} color="bg-slate-50 text-slate-600"
                    onClick={() => navigate(`/comunidades/${comm.id}`)}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Communities;
