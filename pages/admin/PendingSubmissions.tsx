
import React, { useState, useMemo } from 'react';
import { Check, X, Building, Calendar, Edit, Loader2, Flag, Mail, MessageCircle, Clock, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';
import { ChurchLocation } from '../../types';

const PendingSubmissions: React.FC = () => {
    const { 
        allChurchLocations, setAllChurchLocations,
        allEvents, setAllEvents, 
        changeReports, setChangeReports,
        setParishes, setCommunities, setEcclesialLocations
    } = useData();
    
    const navigate = useNavigate();
    const [actionId, setActionId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'submissions' | 'corrections'>('submissions');

    const pendingParishes = useMemo(() => allChurchLocations.filter(loc => loc.status === 'pending'), [allChurchLocations]);
    const pendingEvents = useMemo(() => allEvents.filter(event => event.status === 'pending'), [allEvents]);
    const pendingReports = useMemo(() => changeReports.filter(r => r.status === 'pending'), [changeReports]);

    const getLocationMetadata = (loc: ChurchLocation) => {
        const parishTypes = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];
        const communityTypes = ['Capela', 'Comunidade'];
        
        if (parishTypes.includes(loc.type)) return { table: 'parishes', route: '/admin/parishes' };
        if (communityTypes.includes(loc.type)) return { table: 'communities', route: '/admin/communities' };
        return { table: 'ecclesial_locations', route: '/admin/ecclesial' };
    };

    const handleApprove = async (type: 'location' | 'event', id: string) => {
        setActionId(id);
        
        try {
            let table = '';
            
            if (type === 'location') {
                const loc = allChurchLocations.find(l => l.id === id);
                if (!loc) throw new Error("Local não encontrado na memória.");
                table = getLocationMetadata(loc).table;
            } else {
                table = 'events';
            }

            const { error } = await supabase.from(table).update({ status: 'approved' }).eq('id', id);
            
            if (error) throw error;

            if (type === 'location') {
                const locIndex = allChurchLocations.findIndex(l => l.id === id);
                if (locIndex !== -1) {
                    const updatedLoc = { ...allChurchLocations[locIndex], status: 'approved' as const };
                    setAllChurchLocations(prev => prev.map(loc => loc.id === id ? updatedLoc : loc));

                    if (['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'].includes(updatedLoc.type)) {
                        setParishes(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' } : p));
                    } else if (['Capela', 'Comunidade'].includes(updatedLoc.type)) {
                        setCommunities(prev => prev.map(c => c.id === id ? { ...c, status: 'approved' } : c));
                    } else {
                        setEcclesialLocations(prev => prev.map(e => e.id === id ? { ...e, status: 'approved' } : e));
                    }
                }
            } else {
                const updatedEv = { ...allEvents.find(e => e.id === id)!, status: 'approved' as const };
                setAllEvents(prev => prev.map(e => e.id === id ? updatedEv : e));
            }
        } catch (err: any) {
            console.error(err);
            alert(`Erro ao aprovar: ${err.message}`);
        } finally {
            setActionId(null);
        }
    };

    const handleRecuse = async (type: 'location' | 'event', id: string) => {
         if(window.confirm('Atenção: Esta ação irá recusar e apagar permanentemente este registro. Deseja continuar?')) {
            setActionId(id);
            try {
                let table = '';
                if (type === 'location') {
                    const loc = allChurchLocations.find(l => l.id === id);
                    if (!loc) throw new Error("Local não encontrado.");
                    table = getLocationMetadata(loc).table;
                } else {
                    table = 'events';
                }
                await adminApiService.delete(table, id);

                if (type === 'location') {
                    setAllChurchLocations(prev => prev.filter(p => p.id !== id));
                    setParishes(prev => prev.filter(p => p.id !== id));
                    setCommunities(prev => prev.filter(c => c.id !== id));
                    setEcclesialLocations(prev => prev.filter(e => e.id !== id));
                } else {
                    setAllEvents(prev => prev.filter(e => e.id !== id));
                }
            } catch (err: any) {
                alert(`Falha ao recusar: ${err.message}`);
            } finally {
                setActionId(null);
            }
        }
    };
    
    const handleEdit = (type: 'location' | 'event', id: string) => {
        if (type === 'event') {
            navigate('/admin/events');
        } else {
            const loc = allChurchLocations.find(l => l.id === id);
            if (loc) {
                const { route } = getLocationMetadata(loc);
                navigate(route);
            }
        }
    };

    // Handler para reports de correção
    const handleArchiveReport = async (reportId: string, status: 'reviewed' | 'rejected') => {
        setActionId(reportId);
        try {
            const { error } = await supabase.from('change_reports').update({ status }).eq('id', reportId);
            if (error) throw error;
            setChangeReports(prev => prev.filter(r => r.id !== reportId));
        } catch(err: any) {
            alert(`Erro: ${err.message}`);
        } finally {
            setActionId(null);
        }
    };
    
    const tableHeaderClass = "px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-widest";
    const tableCellClass = "px-6 py-4 whitespace-nowrap text-sm text-slate-700";
    const buttonBase = "p-2 rounded-lg transition-all active:scale-90 disabled:opacity-30";

    return (
        <div className="animate-fade-in space-y-8 pb-10">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h1 className="text-3xl font-bold text-slate-900">Central de Solicitações</h1>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button 
                        onClick={() => setActiveTab('submissions')}
                        className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'submissions' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Novos Cadastros ({pendingParishes.length + pendingEvents.length})
                    </button>
                    <button 
                        onClick={() => setActiveTab('corrections')}
                        className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'corrections' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Correções Enviadas ({pendingReports.length})
                    </button>
                </div>
            </header>

            {activeTab === 'submissions' && (
                <>
                    {/* TABELA DE LOCAIS */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Building size={20} className="text-primary-600" />
                                Locais Pendentes
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className={tableHeaderClass}>Nome</th>
                                        <th className={tableHeaderClass}>Localização</th>
                                        <th className={`${tableHeaderClass} text-center`}>Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                {pendingParishes.length > 0 ? pendingParishes.map(parish => (
                                        <tr key={parish.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className={`${tableCellClass}`}>
                                                <div className="font-bold text-slate-900">{parish.name}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase bg-slate-100 px-2 py-0.5 rounded w-fit mt-1">{parish.type}</div>
                                            </td>
                                            <td className={tableCellClass}>
                                                <div className="text-slate-600">{parish.city}, {parish.state}</div>
                                                <div className="text-xs text-slate-400 truncate max-w-xs">{parish.address}</div>
                                            </td>
                                            <td className={`${tableCellClass}`}>
                                                <div className="flex justify-center gap-2">
                                                    <button disabled={actionId === parish.id} onClick={() => handleApprove('location', parish.id)} className={`${buttonBase} bg-green-50 text-green-600 hover:bg-green-600 hover:text-white`} title="Aprovar">
                                                        {actionId === parish.id ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                                                    </button>
                                                    <button onClick={() => handleEdit('location', parish.id)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`} title="Editar">
                                                        <Edit size={18} />
                                                    </button>
                                                    <button disabled={actionId === parish.id} onClick={() => handleRecuse('location', parish.id)} className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`} title="Recusar">
                                                        {actionId === parish.id ? <Loader2 size={18} className="animate-spin" /> : <X size={18} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={3} className="text-center py-20 text-slate-400 italic">Nenhuma paróquia ou comunidade aguardando aprovação.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* TABELA DE EVENTOS */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Calendar size={20} className="text-primary-600" />
                                Eventos Pendentes
                            </h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className={tableHeaderClass}>Evento</th>
                                        <th className={tableHeaderClass}>Onde & Quando</th>
                                        <th className={`${tableHeaderClass} text-center`}>Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {pendingEvents.length > 0 ? pendingEvents.map(event => (
                                        <tr key={event.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className={tableCellClass}>
                                                <div className="font-bold text-slate-900">{event.title}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase">{event.type}</div>
                                            </td>
                                            <td className={tableCellClass}>
                                                <div className="text-slate-600 text-xs font-bold uppercase mb-1">
                                                    {allChurchLocations.find(l => l.id === (event.communityId || event.parishId || event.locationId))?.name || 'Local Desconhecido'}
                                                </div>
                                                <div className="text-xs text-slate-400">{new Date(event.startTime).toLocaleString('pt-BR')}</div>
                                            </td>
                                            <td className={tableCellClass}>
                                                <div className="flex justify-center gap-2">
                                                    <button disabled={actionId === event.id} onClick={() => handleApprove('event', event.id)} className={`${buttonBase} bg-green-50 text-green-600 hover:bg-green-600 hover:text-white`} title="Aprovar">
                                                        {actionId === event.id ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
                                                    </button>
                                                    <button onClick={() => handleEdit('event', event.id)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`} title="Editar">
                                                        <Edit size={18} />
                                                    </button>
                                                    <button disabled={actionId === event.id} onClick={() => handleRecuse('event', event.id)} className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`} title="Recusar">
                                                        {actionId === event.id ? <Loader2 size={18} className="animate-spin" /> : <X size={18} />}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={3} className="text-center py-20 text-slate-400 italic">Nenhum evento aguardando aprovação.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {activeTab === 'corrections' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Flag size={20} className="text-gold-600" />
                            Sugestões de Correção
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">Verifique as informações, edite o local original manualmente e depois marque aqui como resolvido.</p>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {pendingReports.length > 0 ? pendingReports.map(report => (
                            <div key={report.id} className="p-6 hover:bg-slate-50 transition-colors">
                                <div className="flex flex-col md:flex-row gap-6 justify-between">
                                    <div className="flex-grow space-y-3">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                                            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600">{report.entityType}</span>
                                            <span>Em: {report.entityName}</span>
                                            <span>• {new Date(report.createdAt).toLocaleDateString('pt-BR')}</span>
                                        </div>
                                        <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-amber-900 text-sm italic">
                                            "{report.description}"
                                        </div>
                                        <div className="flex gap-4 text-xs text-slate-500">
                                            <div className="flex items-center gap-1.5"><Flag size={14} className="text-primary-500"/> Reportado por: <strong>{report.reporterName}</strong></div>
                                            <div className="flex items-center gap-1.5"><MessageCircle size={14} className="text-green-500"/> {report.reporterWhatsapp}</div>
                                            {report.reporterEmail && <div className="flex items-center gap-1.5"><Mail size={14} className="text-blue-500"/> {report.reporterEmail}</div>}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 shrink-0 min-w-[140px]">
                                        <button 
                                            onClick={() => {
                                                const route = report.entityType === 'parish' ? '/admin/parishes' : report.entityType === 'community' ? '/admin/communities' : '/admin/portal-settings';
                                                navigate(route);
                                            }}
                                            className="w-full bg-blue-50 text-blue-600 font-bold py-2 rounded-lg text-xs hover:bg-blue-100 flex items-center justify-center gap-2"
                                        >
                                            <Edit size={14} /> Editar Local
                                        </button>
                                        <button 
                                            disabled={actionId === report.id}
                                            onClick={() => handleArchiveReport(report.id, 'reviewed')}
                                            className="w-full bg-green-50 text-green-600 font-bold py-2 rounded-lg text-xs hover:bg-green-100 flex items-center justify-center gap-2"
                                        >
                                            {actionId === report.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} 
                                            Marcar Resolvido
                                        </button>
                                        <button 
                                            disabled={actionId === report.id}
                                            onClick={() => handleArchiveReport(report.id, 'rejected')}
                                            className="w-full bg-red-50 text-red-600 font-bold py-2 rounded-lg text-xs hover:bg-red-100 flex items-center justify-center gap-2"
                                        >
                                            <Trash2 size={14} /> Descartar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="py-20 text-center text-slate-400 italic">
                                Nenhuma sugestão de correção pendente.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PendingSubmissions;
