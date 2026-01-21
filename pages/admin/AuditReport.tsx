
import React, { useMemo, useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Search, Download, AlertTriangle, CheckCircle, FileText, Globe, Map } from 'lucide-react';

const AuditReport: React.FC = () => {
    const { dioceses, archdioceses } = useData();
    const [search, setSearch] = useState('');

    const reportData = useMemo(() => {
        return dioceses.map(d => {
            const arch = archdioceses.find(a => a.id === d.archdioceseId);
            return {
                id: d.id,
                name: d.name,
                archName: arch?.name || '⚠️ SEM ARQUIDIOCESE',
                state: arch?.state || '??',
                region: arch?.region || '??',
                isInconsistent: !arch
            };
        }).sort((a, b) => a.archName.localeCompare(b.archName) || a.name.localeCompare(b.name));
    }, [dioceses, archdioceses]);

    const filteredData = useMemo(() => {
        const query = search.toLowerCase();
        return reportData.filter(item => 
            item.name.toLowerCase().includes(query) || 
            item.archName.toLowerCase().includes(query) ||
            item.state.toLowerCase().includes(query)
        );
    }, [reportData, search]);

    const stats = {
        totalArchs: archdioceses.length,
        totalDios: dioceses.length,
        inconsistencies: reportData.filter(d => d.isInconsistent).length
    };

    const handleCopyJSON = () => {
        const json = JSON.stringify(reportData, null, 2);
        navigator.clipboard.writeText(json);
        alert('JSON copiado para a área de transferência!');
    };

    return (
        <div className="animate-fade-in space-y-8 pb-10" style={{ colorScheme: 'light' }}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Relatório Geral de Auditoria</h1>
                    <p className="text-sm text-slate-500">Conferência completa da hierarquia eclesiástica cadastrada.</p>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handleCopyJSON}
                        className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        <FileText size={16} /> Copiar JSON
                    </button>
                    <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors shadow-sm"
                    >
                        <Download size={16} /> Imprimir Relatório
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="bg-primary-50 text-primary-600 p-3 rounded-lg"><Globe size={24}/></div>
                    <div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Arquidioceses</p>
                        <p className="text-2xl font-black text-slate-900">{stats.totalArchs}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-lg"><Map size={24}/></div>
                    <div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Dioceses Totais</p>
                        <p className="text-2xl font-black text-slate-900">{stats.totalDios}</p>
                    </div>
                </div>
                <div className={`bg-white p-6 rounded-xl border shadow-sm flex items-center gap-4 ${stats.inconsistencies > 0 ? 'border-red-200' : 'border-green-200'}`}>
                    <div className={`${stats.inconsistencies > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'} p-3 rounded-lg`}>
                        {stats.inconsistencies > 0 ? <AlertTriangle size={24}/> : <CheckCircle size={24}/>}
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Integridade</p>
                        <p className={`text-2xl font-black ${stats.inconsistencies > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {stats.inconsistencies === 0 ? '100% OK' : `${stats.inconsistencies} Erros`}
                        </p>
                    </div>
                </div>
            </div>

            {/* List Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <div className="relative w-full max-w-md">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Filtrar relatório por nome, arquidiocese ou UF..." 
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-primary-500 focus:border-primary-500"
                        />
                    </div>
                    <div className="text-xs text-slate-500 font-medium ml-4">
                        Exibindo {filteredData.length} de {stats.totalDios} registros
                    </div>
                </div>
                
                <div className="overflow-x-auto max-h-[600px] custom-scrollbar">
                    <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                            <tr className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">
                                <th className="px-6 py-4">Diocese</th>
                                <th className="px-6 py-4">Arquidiocese Metropolitana</th>
                                <th className="px-6 py-4 text-center">UF</th>
                                <th className="px-6 py-4">Região</th>
                                <th className="px-6 py-4 text-right">ID Referência</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredData.map((item, idx) => (
                                <tr key={item.id} className={`${item.isInconsistent ? 'bg-red-50' : 'hover:bg-slate-50'} transition-colors`}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <span className="text-slate-400 text-[10px] font-mono">{idx + 1}.</span>
                                            <span className="font-bold text-slate-900">{item.name}</span>
                                        </div>
                                    </td>
                                    <td className={`px-6 py-4 ${item.isInconsistent ? 'text-red-600 font-bold' : 'text-slate-600'}`}>
                                        {item.archName}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-black text-xs">
                                            {item.state}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">{item.region}</td>
                                    <td className="px-6 py-4 text-right">
                                        <span className="text-[10px] font-mono text-slate-300">{item.id.substring(0, 8)}...</span>
                                    </td>
                                </tr>
                            ))}
                            {filteredData.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-20 text-center text-slate-400 italic bg-white">
                                        Nenhum registro encontrado para os filtros aplicados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AuditReport;
