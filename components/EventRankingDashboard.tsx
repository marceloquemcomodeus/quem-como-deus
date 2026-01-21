
import React, { useState, useMemo } from 'react';
import { Trophy, Medal, ChevronDown, ChevronUp, Map as MapIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../contexts/DataContext';

// Configuração do Modo de Ranking: 'communities' ou 'events'
const RANKING_MODE: 'communities' | 'events' = 'communities';

interface StateRanking {
  rank: number;
  state: string;
  uf: string;
  region: string;
  count: number;
}

// Mapeamento auxiliar para enriquecer os dados (UF -> Nome e Região)
const BRAZIL_STATES: Record<string, { name: string, region: string }> = {
  'AC': { name: 'Acre', region: 'Norte' },
  'AL': { name: 'Alagoas', region: 'Nordeste' },
  'AP': { name: 'Amapá', region: 'Norte' },
  'AM': { name: 'Amazonas', region: 'Norte' },
  'BA': { name: 'Bahia', region: 'Nordeste' },
  'CE': { name: 'Ceará', region: 'Nordeste' },
  'DF': { name: 'Distrito Federal', region: 'Centro-Oeste' },
  'ES': { name: 'Espírito Santo', region: 'Sudeste' },
  'GO': { name: 'Goiás', region: 'Centro-Oeste' },
  'MA': { name: 'Maranhão', region: 'Nordeste' },
  'MT': { name: 'Mato Grosso', region: 'Centro-Oeste' },
  'MS': { name: 'Mato Grosso do Sul', region: 'Centro-Oeste' },
  'MG': { name: 'Minas Gerais', region: 'Sudeste' },
  'PA': { name: 'Pará', region: 'Norte' },
  'PB': { name: 'Paraíba', region: 'Nordeste' },
  'PR': { name: 'Paraná', region: 'Sul' },
  'PE': { name: 'Pernambuco', region: 'Nordeste' },
  'PI': { name: 'Piauí', region: 'Nordeste' },
  'RJ': { name: 'Rio de Janeiro', region: 'Sudeste' },
  'RN': { name: 'Rio Grande do Norte', region: 'Nordeste' },
  'RS': { name: 'Rio Grande do Sul', region: 'Sul' },
  'RO': { name: 'Rondônia', region: 'Norte' },
  'RR': { name: 'Roraima', region: 'Norte' },
  'SC': { name: 'Santa Catarina', region: 'Sul' },
  'SP': { name: 'São Paulo', region: 'Sudeste' },
  'SE': { name: 'Sergipe', region: 'Nordeste' },
  'TO': { name: 'Tocantins', region: 'Norte' },
};

const EventRankingDashboard: React.FC = () => {
  const { communities, events, loading } = useData();
  const [showAll, setShowAll] = useState(false);

  // Processamento dos dados reais
  const rankingData = useMemo(() => {
    // 1. Inicializa TODOS os estados com 0
    const statsMap: Record<string, number> = {};
    Object.keys(BRAZIL_STATES).forEach(uf => {
        statsMap[uf] = 0;
    });

    // 2. Escolha da fonte de dados e contagem
    const dataSource = RANKING_MODE === 'communities' ? communities : events;

    if (dataSource && dataSource.length > 0) {
        dataSource.forEach(item => {
            // Normalização robusta do estado
            const rawState = (item as any).state || '';
            let stateCode = rawState.trim().toUpperCase();
            
            // Se o estado vier por extenso (ex: "SÃO PAULO"), tenta mapear para sigla
            if (stateCode.length > 2) {
                const entry = Object.entries(BRAZIL_STATES).find(([sigla, data]) => 
                    data.name.toUpperCase() === stateCode || 
                    data.name.toUpperCase().includes(stateCode) // Tentativa de match parcial seguro
                );
                if (entry) stateCode = entry[0];
            }
            
            // Contabiliza apenas se for um estado válido na lista
            if (statsMap.hasOwnProperty(stateCode)) {
                statsMap[stateCode]++;
            }
        });
    }

    // 3. Transforma em array e ordena (Quantidade DESC, depois Alfabetico ASC)
    const sorted = Object.keys(statsMap)
      .map(uf => ({
        uf,
        state: BRAZIL_STATES[uf].name,
        region: BRAZIL_STATES[uf].region,
        count: statsMap[uf]
      }))
      .sort((a, b) => {
          // Critério 1: Contagem (Maior primeiro)
          if (b.count !== a.count) return b.count - a.count;
          // Critério 2: Nome do Estado (A-Z)
          return a.state.localeCompare(b.state);
      });

    // 4. Adiciona o rank
    return sorted.map((item, index) => ({
      ...item,
      rank: index + 1
    })) as StateRanking[];

  }, [communities, events]);

  if (loading) {
    return (
      <div className="py-12 bg-slate-50/50 rounded-3xl border border-slate-200/60 p-8 flex justify-center">
        <Loader2 className="animate-spin text-slate-400" />
      </div>
    );
  }

  // Previne divisão por zero na barra de progresso se o máximo for 0
  const highestCount = rankingData.length > 0 ? rankingData[0].count : 0;
  const maxCount = highestCount === 0 ? 1 : highestCount;

  const podium = rankingData.slice(0, 3);
  const others = rankingData.slice(3);
  const visibleOthers = showAll ? others : others.slice(0, 5); // Mostra os top 5 fora do pódio (total 8)

  const labelMetric = RANKING_MODE === 'communities' ? 'Comunidades' : 'Missões';
  const labelSub = RANKING_MODE === 'communities' ? 'Locais Cadastrados' : 'Eventos Realizados';

  return (
    <section className="py-12 bg-slate-50/50 rounded-3xl border border-slate-200/60 p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <div className="bg-primary-900 p-3 rounded-2xl shadow-lg shadow-primary-900/20">
            <Trophy className="text-gold-400 w-8 h-8" />
          </div>
          <div>
            <h2 className="text-3xl font-serif font-bold text-slate-900">Engajamento Nacional</h2>
            <p className="text-slate-500 font-medium">Rank de {labelMetric.toLowerCase()} ativas por estado</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-widest shadow-sm">
          <MapIcon size={14} /> Atualizado em tempo real
        </div>
      </div>

      {/* Podium Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {podium.map((item) => (
          <motion.div
            key={item.uf}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`relative p-8 rounded-3xl border transition-all duration-500 shadow-xl flex flex-col items-center text-center ${
              item.rank === 1
                ? 'bg-primary-900 border-gold-400 text-white scale-105 z-10'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Crown/Rank Badge */}
            <div className={`absolute -top-5 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl border-2 rotate-12 ${
              item.rank === 1 ? 'bg-gold-500 border-gold-300 text-primary-950' : 
              item.rank === 2 ? 'bg-slate-200 border-slate-100 text-slate-600' : 
              'bg-orange-100 border-orange-50 text-orange-700'
            }`}>
              {item.rank === 1 ? <Trophy size={24} /> : <Medal size={24} />}
            </div>

            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl mb-4 ${
               item.rank === 1 ? 'bg-white/10 text-gold-400' : 'bg-slate-100 text-primary-900'
            }`}>
              {item.uf}
            </div>
            
            <h3 className="font-serif font-bold text-2xl mb-1">{item.state}</h3>
            <span className={`text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full mb-6 ${
              item.rank === 1 ? 'bg-white/10 text-gold-400' : 'bg-primary-50 text-primary-700'
            }`}>
              Região {item.region}
            </span>

            <div className="w-full space-y-4">
              <div className="flex justify-between items-end">
                <span className={`text-xs font-bold uppercase ${item.rank === 1 ? 'text-primary-200' : 'text-slate-400'}`}>{labelSub}</span>
                <span className="text-3xl font-black">{item.count}</span>
              </div>
              <div className={`w-full h-2.5 rounded-full overflow-hidden ${item.rank === 1 ? 'bg-white/10' : 'bg-slate-100'}`}>
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(item.count / maxCount) * 100}%` }}
                  className={`h-full rounded-full ${item.rank === 1 ? 'bg-gold-500' : 'bg-primary-600'}`}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Others Grid */}
      {others.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AnimatePresence>
            {visibleOthers.map((item, idx) => (
              <motion.div
                key={item.uf}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white border border-slate-200 p-4 rounded-2xl flex items-center gap-4 hover:shadow-md transition-shadow group"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-slate-50 flex flex-col items-center justify-center text-xs font-black text-slate-400 border border-slate-100 group-hover:bg-primary-50 group-hover:text-primary-600 group-hover:border-primary-100 transition-colors">
                  <span className="text-[10px] leading-none opacity-50 mb-0.5">{item.rank}º</span>
                  <span className="leading-none">{item.uf}</span>
                </div>
                
                <div className="flex-grow">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-slate-800 text-sm truncate">{item.state}</h4>
                    <span className={`text-xs font-black ${item.count > 0 ? 'text-primary-900' : 'text-slate-300'}`}>{item.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${(item.count / maxCount) * 100}%` }}
                      className="h-full bg-primary-400 rounded-full"
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Toggle Visibility */}
      {others.length > 5 && (
        <div className="mt-10 flex justify-center">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="group flex items-center gap-3 bg-white border border-slate-200 px-8 py-3 rounded-2xl text-slate-600 font-bold hover:bg-primary-900 hover:text-white hover:border-primary-900 transition-all shadow-sm"
          >
            {showAll ? (
              <>Ver Menos <ChevronUp size={18} className="group-hover:-translate-y-1 transition-transform" /></>
            ) : (
              <>Ver Todos os Estados <ChevronDown size={18} className="group-hover:translate-y-1 transition-transform" /></>
            )}
          </button>
        </div>
      )}
    </section>
  );
};

export default EventRankingDashboard;
