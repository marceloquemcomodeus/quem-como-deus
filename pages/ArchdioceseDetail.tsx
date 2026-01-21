
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { MapPin, Phone, Globe, ChevronLeft, Building2, Users, LayoutGrid, Calendar, ArrowRight, Shield } from 'lucide-react';
import CollaborationWidget from '../components/CollaborationWidget';

const ArchdioceseDetail: React.FC = () => {
  const { archdioceses, dioceses, churchLocations } = useData();
  const { id } = useParams<{ id: string }>();
  
  const arch = archdioceses.find(a => a.id === id);
  const sufraganeas = dioceses
    .filter(d => d.archdioceseId === id)
    .sort((a, b) => a.name.localeCompare(b.name));
  
  // Encontra a Catedral Metropolitana
  const cathedral = churchLocations.find(l => 
    l.type === 'Catedral' && 
    (l.name.toLowerCase().includes(arch?.name.toLowerCase().replace('arquidiocese de ', '') || ''))
  );

  if (!arch) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Arquidiocese não encontrada</h1>
        <Link to="/comunidades" className="text-primary-600 hover:underline mt-4 inline-block">Voltar para Comunidades</Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Hero Section */}
      <header className="relative bg-primary-900 pt-24 pb-32 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <Link to="/comunidades" className="text-primary-200 hover:text-white flex items-center gap-2 mb-8 transition-colors font-bold text-sm">
            <ChevronLeft size={18} /> Navegador Territorial
          </Link>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="w-32 h-32 bg-white/10 backdrop-blur-md rounded-[2rem] flex items-center justify-center border border-white/20 shadow-2xl">
               <Building2 size={64} className="text-gold-400" />
            </div>
            <div className="text-center md:text-left">
              <span className="text-gold-500 font-black uppercase tracking-[0.2em] text-xs">Sede Metropolitana</span>
              <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mt-2 leading-tight">{arch.name}</h1>
              <p className="text-primary-100 text-lg mt-2 font-medium">{arch.region} • Estado de {arch.state}</p>
              
              <CollaborationWidget 
                entityId={arch.id} 
                entityName={arch.name} 
                entityType="archdiocese" 
                updatedAt={arch.updated_at}
                darkBackground
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 p-8 md:p-12">
              <h2 className="text-3xl font-serif font-bold text-slate-800 mb-6">História e Missão</h2>
              <p className="text-slate-600 leading-relaxed font-serif text-lg">
                {arch.bio || `A ${arch.name} é a sede de uma Província Eclesiástica no coração da região ${arch.region}. Como sede metropolitana, exerce a coordenação da ação evangelizadora e administrativa, zelando pela unidade e fé em todo o seu território sufragâneo.`}
              </p>
            </section>

            {/* Sufraganeas */}
            <section>
              <div className="flex items-center justify-between mb-6 px-4">
                 <h2 className="text-2xl font-serif font-bold text-slate-800 flex items-center gap-3">
                   <Shield className="text-primary-600" /> Dioceses Sufragâneas
                 </h2>
                 <span className="bg-primary-100 text-primary-700 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest">{sufraganeas.length} Jurisdições</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sufraganeas.map(dio => (
                  <Link key={dio.id} to={`/diocese/${dio.id}`} className="group bg-white p-6 rounded-[1.5rem] border border-slate-200 hover:border-primary-400 hover:shadow-xl transition-all flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-primary-700 transition-colors text-lg">{dio.name}</h3>
                      <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">Acessar Perfil Diocesano</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-primary-600 transition-all shadow-inner">
                      <ArrowRight size={20} className="text-slate-300 group-hover:text-white transition-all group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* Cúria Info */}
            <div className="bg-white rounded-[2rem] shadow-xl border border-slate-200 p-8">
              <h3 className="font-bold text-slate-800 text-xl mb-6 border-b border-slate-100 pb-4 flex items-center gap-2">
                <Building2 size={20} className="text-primary-600" /> Cúria Metropolitana
              </h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-slate-50 p-2 rounded-lg"><MapPin className="text-primary-500" size={18} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Sede Administrativa</p>
                    <p className="text-slate-700 text-sm mt-1 leading-relaxed">{arch.address || 'Endereço da Chancelaria em atualização.'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                   <div className="bg-slate-50 p-2 rounded-lg"><Phone className="text-primary-500" size={18} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Telefone Geral</p>
                    <p className="text-slate-700 text-sm mt-1">{arch.phone || '(00) 0000-0000'}</p>
                  </div>
                </div>
                {arch.website && (
                  <a href={arch.website} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 bg-primary-600 text-white font-black py-4 px-4 rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/20 active:scale-95 uppercase text-[10px] tracking-widest">
                    <Globe size={16} /> Visitar Portal Oficial
                  </a>
                )}
              </div>
            </div>

            {/* Catedral Metropolitana Link */}
            {cathedral && (
               <Link to={`/comunidades/${cathedral.id}`} className="block relative h-56 rounded-[2rem] overflow-hidden shadow-2xl group border-4 border-white">
                 <img src={cathedral.image} alt={cathedral.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                 <div className="absolute bottom-0 p-6 text-white w-full">
                   <div className="bg-gold-500 text-primary-950 text-[9px] font-black uppercase px-2 py-0.5 rounded-full w-fit mb-2">Catedral Mãe</div>
                   <h4 className="font-serif font-bold text-xl leading-tight">{cathedral.name}</h4>
                   <p className="text-xs text-white/70 mt-1 flex items-center gap-1"><MapPin size={12}/> {cathedral.city}</p>
                 </div>
               </Link>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ArchdioceseDetail;
