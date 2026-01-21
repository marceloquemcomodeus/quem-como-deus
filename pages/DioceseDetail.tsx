
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { MapPin, Phone, Globe, ChevronLeft, Church, Heart, Shield, Building, Info, ArrowRight, Map } from 'lucide-react';
import CollaborationWidget from '../components/CollaborationWidget';

const DioceseDetail: React.FC = () => {
  const { archdioceses, dioceses, churchLocations, clergy } = useData();
  const { id } = useParams<{ id: string }>();
  
  const dio = dioceses.find(d => d.id === id);
  const arch = archdioceses.find(a => a.id === dio?.archdioceseId);
  const parishes = churchLocations
    .filter(l => l.dioceseId === id && ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'].includes(l.type))
    .sort((a, b) => a.name.localeCompare(b.name));
    
  const bishop = clergy.find(c => c.id === dio?.bishopId);
  const cathedral = churchLocations.find(l => l.dioceseId === id && l.type === 'Catedral');

  if (!dio) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Diocese não encontrada</h1>
        <Link to="/comunidades" className="text-primary-600 hover:underline mt-4 inline-block">Voltar</Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      {/* Header Profile */}
      <header className="bg-white border-b border-slate-200 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4">
          <Link to={arch ? `/arquidiocese/${arch.id}` : '/comunidades'} className="text-primary-600 hover:text-primary-800 flex items-center gap-2 mb-8 transition-colors text-sm font-bold">
            <ChevronLeft size={16} /> Voltar para {arch?.name || 'Província'}
          </Link>
          <div className="flex flex-col md:flex-row items-center gap-10">
            <div className="w-32 h-32 rounded-3xl bg-primary-50 flex items-center justify-center border-2 border-primary-100 shadow-inner">
               <Shield size={64} className="text-primary-600" />
            </div>
            <div className="text-center md:text-left flex-grow">
               <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                  <span className="text-xs font-black uppercase bg-primary-900 text-white px-2 py-0.5 rounded tracking-tighter">Diocese Latina</span>
                  <span className="text-xs font-bold text-slate-400">•</span>
                  <Link to={`/arquidiocese/${arch?.id}`} className="text-xs font-bold text-slate-500 hover:text-primary-600 uppercase tracking-widest">{arch?.name}</Link>
               </div>
               <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900">{dio.name}</h1>
               <div className="flex items-center justify-center md:justify-start gap-6 mt-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Building size={16} />
                    <span className="text-sm font-medium">{parishes.length} Paróquias e Sedes</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-500">
                    <MapPin size={16} />
                    <span className="text-sm font-medium">{arch?.state}</span>
                  </div>
               </div>
               <div className="mt-6 flex justify-center md:justify-start">
                   <CollaborationWidget 
                        entityId={dio.id} 
                        entityName={dio.name} 
                        entityType="diocese" 
                        updatedAt={dio.updated_at} 
                   />
               </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Info */}
          <div className="lg:col-span-8 space-y-8">
            {/* Bio */}
            <section className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
              <h2 className="text-2xl font-serif font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Info className="text-primary-600" /> Sobre a Diocese
              </h2>
              <p className="text-slate-600 leading-relaxed font-serif text-lg italic">
                {dio.bio || `A ${dio.name} é uma circunscrição eclesiástica da Igreja Católica no Brasil, pertencente à Província Eclesiástica de ${arch?.name.replace('Arquidiocese de ', '') || 'sua região'}. Sua missão é levar o Evangelho a todos os recantos de seu território.`}
              </p>
            </section>

            {/* Paróquias Destaque */}
            <section>
              <div className="flex items-center justify-between mb-6 px-2">
                <h2 className="text-2xl font-serif font-bold text-slate-800">Diretório de Paróquias</h2>
                <div className="flex items-center gap-2 text-primary-600 bg-primary-50 px-4 py-1.5 rounded-full text-sm font-bold border border-primary-100">
                  <Map size={16} /> Mapa Ativo
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parishes.map(p => (
                  <Link key={p.id} to={`/comunidades/${p.id}`} className="group flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-200 hover:border-primary-400 hover:shadow-lg transition-all">
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                      <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt={p.name} />
                    </div>
                    <div className="flex-grow min-w-0">
                       <h3 className="font-bold text-slate-900 group-hover:text-primary-700 truncate">{p.name}</h3>
                       <p className="text-xs text-slate-500 truncate">{p.city}</p>
                       <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-black uppercase text-primary-500 bg-primary-50 px-1.5 py-0.5 rounded">{p.type}</span>
                          <span className="text-[10px] font-bold text-slate-300">ID: {p.id.substring(0,6)}</span>
                       </div>
                    </div>
                    <ArrowRight size={18} className="text-slate-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                  </Link>
                ))}
              </div>
              <div className="mt-8 text-center">
                 <Link to="/mapa" className="inline-flex items-center gap-2 bg-primary-600 text-white font-bold px-8 py-3.5 rounded-2xl hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/20 active:scale-95">
                    Ver todas no Mapa da Fé <MapPin size={18} />
                 </Link>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Bispo */}
            {bishop && (
               <section className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 text-center">
                  <img src={bishop.avatar} className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-primary-50 mb-4 shadow-md" alt={bishop.name} />
                  <p className="text-xs font-black text-slate-400 uppercase mb-1">Bispo Diocesano</p>
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">{bishop.title} {bishop.name}</h3>
                  <Link to={`/clero/${bishop.id}`} className="mt-4 inline-block text-sm font-bold text-primary-600 hover:underline">Ver Biografia Completa</Link>
               </section>
            )}

            {/* Cúria Contact */}
            <section className="bg-primary-900 text-white p-8 rounded-3xl shadow-xl border border-primary-800">
               <h3 className="text-xl font-serif font-bold text-gold-400 mb-6 flex items-center gap-2">
                 <Building size={20} /> Cúria Diocesana
               </h3>
               <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="text-gold-500 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-[10px] font-black uppercase text-primary-400">Chancelaria</p>
                      <p className="text-sm mt-1 leading-relaxed">{dio.address || 'Endereço em atualização.'}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Phone className="text-gold-500 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-[10px] font-black uppercase text-primary-400">Telefone</p>
                      <p className="text-sm mt-1">{dio.phone || '(00) 0000-0000'}</p>
                    </div>
                  </div>
                  {dio.website && (
                    <a href={dio.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all border border-white/5">
                       <Globe size={18} className="text-gold-400" />
                       <span className="text-sm font-bold">Acesse o Portal Oficial</span>
                    </a>
                  )}
               </div>
            </section>

             {/* Catedral Diocesana */}
             {cathedral && (
                <section className="bg-white p-6 rounded-3xl shadow-xl border border-slate-200 group">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Church size={18} className="text-primary-600" /> Igreja Catedral
                  </h3>
                  <div className="h-32 rounded-xl overflow-hidden mb-4 bg-slate-100">
                    <img src={cathedral.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={cathedral.name} />
                  </div>
                  <h4 className="font-bold text-slate-900 group-hover:text-primary-700 transition-colors">{cathedral.name}</h4>
                  <p className="text-xs text-slate-500 mt-1 truncate">{cathedral.address}</p>
                  <Link to={`/comunidades/${cathedral.id}`} className="mt-4 flex items-center justify-center gap-2 w-full bg-primary-50 text-primary-700 py-3 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-primary-600 hover:text-white transition-all">
                    Agenda e Horários
                  </Link>
                </section>
             )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DioceseDetail;
