
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { User, ChevronRight, Search } from 'lucide-react';
import { ClericRole, Cleric } from '../types';

const ClergyDirectory: React.FC = () => {
  const { clergy: CLERGY, dioceses: DIOCESES, archdioceses: ARCHDIOCESES } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<ClericRole | 'Todos'>('Todos');
  const [selectedArchdiocese, setSelectedArchdiocese] = useState('Todos');
  const [selectedDiocese, setSelectedDiocese] = useState('Todos');

  const availableDioceses = useMemo(() => {
    if (selectedArchdiocese === 'Todos') return DIOCESES;
    return DIOCESES.filter(d => d.archdioceseId === selectedArchdiocese);
  }, [selectedArchdiocese, DIOCESES]);

  const filteredClergy = useMemo(() => {
    return CLERGY.filter(cleric => {
      const matchesSearch = cleric.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = selectedRole === 'Todos' || cleric.role === selectedRole;
      const matchesDiocese = selectedDiocese === 'Todos' || cleric.dioceseId === selectedDiocese;
      
      const diocese = DIOCESES.find(d => d.id === cleric.dioceseId);
      const matchesArchdiocese = selectedArchdiocese === 'Todos' || (diocese && diocese.archdioceseId === selectedArchdiocese);

      return matchesSearch && matchesRole && matchesDiocese && matchesArchdiocese;
    });
  }, [searchQuery, selectedRole, selectedArchdiocese, selectedDiocese, CLERGY, DIOCESES]);

  const groupedClergy = useMemo(() => {
    return filteredClergy.reduce((acc, cleric) => {
      const dioceseId = cleric.dioceseId;
      if (!acc[dioceseId]) {
        acc[dioceseId] = [];
      }
      acc[dioceseId].push(cleric);
      return acc;
    }, {} as Record<string, Cleric[]>);
  }, [filteredClergy]);

  const clericRoles: (ClericRole | 'Todos')[] = ['Todos', 'Arcebispo', 'Bispo', 'Padre', 'Diácono'];
  const selectStyle = "block w-full pl-3 pr-8 py-2.5 border-slate-300 bg-slate-50 border rounded-lg text-slate-700 focus:ring-primary-500 focus:border-primary-500 text-sm appearance-none cursor-pointer";

  return (
    <div className="bg-slate-50 min-h-screen">
      <header className="bg-primary-900 py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-primary-800 border-2 border-primary-700">
            <User className="w-8 h-8 text-primary-200" />
          </div>
          <h1 className="text-4xl font-serif font-bold text-white drop-shadow-md">Clero e Pastores</h1>
          <p className="text-primary-200 mt-2 max-w-2xl mx-auto">
            Conheça os sacerdotes e bispos que servem em nossas dioceses.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-16 relative z-10">
        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl shadow-lg border border-slate-200 mb-8 sticky top-20 z-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative lg:col-span-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                        type="text"
                        placeholder="Buscar pelo nome..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full h-full pl-10 pr-4 py-2.5 border-slate-300 bg-white border rounded-lg text-slate-900 focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>
                <div>
                    <select value={selectedRole} onChange={e => setSelectedRole(e.target.value as (ClericRole | 'Todos'))} className={selectStyle}>
                        {clericRoles.map(role => <option key={role} value={role}>{role === 'Todos' ? 'Todos os Cargos' : role}</option>)}
                    </select>
                </div>
                 <div>
                    <select value={selectedArchdiocese} onChange={e => { setSelectedArchdiocese(e.target.value); setSelectedDiocese('Todos'); }} className={selectStyle}>
                        <option value="Todos">Todas as Arquidioceses</option>
                        {ARCHDIOCESES.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                </div>
                <div className="lg:col-span-2">
                     <select value={selectedDiocese} onChange={e => setSelectedDiocese(e.target.value)} className={selectStyle}>
                        <option value="Todos">Todas as Dioceses</option>
                        {availableDioceses.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                </div>
            </div>
        </div>

        {/* Results */}
        <div className="space-y-8">
            {Object.keys(groupedClergy).length > 0 ? (
                Object.keys(groupedClergy).map(dioceseId => {
                    const diocese = DIOCESES.find(d => d.id === dioceseId);
                    return (
                        <div key={dioceseId}>
                            <h2 className="text-2xl font-serif font-bold text-primary-900 pb-2 mb-4 border-b-2 border-primary-100">
                                {diocese?.name || 'Diocese Desconhecida'}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {groupedClergy[dioceseId].map(cleric => (
                                    <Link 
                                      key={cleric.id} 
                                      to={`/clero/${cleric.id}`}
                                      className="group flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md hover:border-primary-300 transition-all"
                                    >
                                      <img src={cleric.avatar} alt={cleric.name} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
                                      <div className="flex-grow">
                                        <h3 className="font-bold text-slate-800 text-lg group-hover:text-primary-700">{cleric.title} {cleric.name}</h3>
                                        <p className="text-sm text-slate-500">{cleric.role}</p>
                                      </div>
                                      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-600 transition-all" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )
                })
            ) : (
                <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-slate-200">
                    <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-slate-900">Nenhum Resultado</h3>
                    <p className="text-slate-500 max-w-md mx-auto mt-2">
                        Não encontramos membros do clero com os filtros selecionados. Tente ajustar sua busca.
                    </p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ClergyDirectory;