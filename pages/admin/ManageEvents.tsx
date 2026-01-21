
import React, { useState, useMemo, useEffect } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, Loader2, CheckCircle, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, User, MapPin, Building, Globe, Map } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Event, ChurchLocation, ChurchLocationType } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const ITEMS_PER_PAGE = 20;
const PARISH_TYPES: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

const ManageEvents: React.FC = () => {
    const { 
        allEvents: events, setAllEvents: setEvents, 
        setEvents: setActiveEvents, 
        churchLocations: LOCATIONS, // Usando a lista unificada para facilitar leitura
        clergy: CLERGY, dioceses: DIOCESES, archdioceses: ARCHDIOCESES
    } = useData();
    
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<Partial<Event>>({
        type: 'Missa',
        startTime: new Date().toISOString().slice(0, 16),
        status: 'approved',
        frequency: 'Único',
        isRecurring: false,
        isBannerFeatured: false
    });

    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');
    const [selParishId, setSelParishId] = useState('');
    const [selCommId, setSelCommId] = useState('');

    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    const paginatedEvents = useMemo(() => events.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE), [events, currentPage]);
    
    const filteredDios = useMemo(() => selArchId ? DIOCESES.filter(d => d.archdioceseId === selArchId) : [], [selArchId, DIOCESES]);
    const filteredParishes = useMemo(() => selDioId ? LOCATIONS.filter(l => l.dioceseId === selDioId && PARISH_TYPES.includes(l.type)) : [], [selDioId, LOCATIONS]);
    const filteredComms = useMemo(() => selParishId ? LOCATIONS.filter(l => l.parishId === selParishId) : [], [selParishId, LOCATIONS]);

    const handleEdit = (event: Event) => {
        // Lógica de Reconstrução da Hierarquia para Edição
        let pId = '', cId = '', dId = '', aId = '';

        if (event.communityId) {
            const comm = LOCATIONS.find(l => l.id === event.communityId);
            if (comm) {
                cId = comm.id;
                pId = comm.parishId || '';
                const parish = LOCATIONS.find(l => l.id === pId);
                dId = parish?.dioceseId || '';
            }
        } else if (event.parishId) {
            pId = event.parishId;
            const parish = LOCATIONS.find(l => l.id === pId);
            dId = parish?.dioceseId || '';
        } 
        // Nota: Ecclesial Location ainda não suportado no filtro visual simples, seria necessário um toggle.

        if (dId) {
            const dio = DIOCESES.find(d => d.id === dId);
            aId = dio?.archdioceseId || '';
        }

        setSelArchId(aId);
        setSelDioId(dId);
        setSelParishId(pId);
        setSelCommId(cId);

        setEditingEvent({
            ...event,
            startTime: new Date(event.startTime).toISOString().slice(0, 16),
            endTime: event.endTime ? new Date(event.endTime).toISOString().slice(0, 16) : ''
        });
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingEvent({ type: 'Missa', startTime: new Date().toISOString().slice(0, 16), status: 'approved', isBannerFeatured: false });
        setSelArchId(''); setSelDioId(''); setSelParishId(''); setSelCommId('');
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Lógica de Destino: Prioridade Comunidade -> Paróquia
        const isCommunity = !!selCommId;
        const targetId = isCommunity ? selCommId : selParishId;

        if (!targetId) {
            alert("Por favor, selecione ao menos a Paróquia responsável.");
            return;
        }

        setIsSaving(true);
        try {
            const isNew = !editingEvent.id;
            
            // Payload ajustado para as novas colunas
            const payload = {
                title: editingEvent.title,
                type: editingEvent.type,
                
                // Gravação condicional nas chaves estrangeiras
                parish_id: isCommunity ? null : selParishId,
                community_id: isCommunity ? selCommId : null,
                ecclesial_location_id: null, // TODO: Adicionar suporte a Ecclesial no form
                
                celebrant_id: editingEvent.celebrantId || null,
                start_time: new Date(editingEvent.startTime!).toISOString(),
                end_time: editingEvent.endTime ? new Date(editingEvent.endTime).toISOString() : null,
                description: editingEvent.description,
                image_url: editingEvent.image,
                is_recurring: editingEvent.isRecurring || false,
                frequency: editingEvent.frequency,
                status: editingEvent.status || 'approved',
                is_banner_featured: editingEvent.isBannerFeatured || false
            };

            const { data, error } = isNew
                ? await supabase.from('events').insert([payload]).select().single()
                : await supabase.from('events').update(payload).eq('id', editingEvent.id).select().single();

            if (error) throw error;

            // Mapeamento de volta para o frontend (CamelCase)
            const mapped: Event = {
                id: data.id,
                title: data.title,
                type: data.type,
                // UI Helpers
                locationId: targetId, 
                parishId: data.parish_id,
                communityId: data.community_id,
                ecclesialLocationId: data.ecclesial_location_id,
                
                celebrantId: data.celebrant_id,
                startTime: data.start_time,
                endTime: data.end_time,
                description: data.description,
                image: data.image_url,
                isRecurring: data.is_recurring,
                frequency: data.frequency,
                status: data.status,
                isBannerFeatured: data.is_banner_featured
            };

            if (isNew) {
                setEvents(prev => [mapped, ...prev]);
                if (mapped.status === 'approved') setActiveEvents(prev => [mapped, ...prev]);
            } else {
                setEvents(prev => prev.map(ev => ev.id === mapped.id ? mapped : ev));
                setActiveEvents(prev => prev.map(ev => ev.id === mapped.id ? mapped : ev));
            }
            handleCancel();
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Tem certeza que deseja apagar este evento?')) {
            setActionId(id);
            try {
                await adminApiService.delete('events', id);
                setEvents(prev => prev.filter(e => e.id !== id));
                setActiveEvents(prev => prev.filter(e => e.id !== id));
            } catch (err: any) {
                alert(`Erro ao excluir: ${err.message}`);
            } finally {
                setActionId(null);
            }
        }
    };

    const inputBase = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none shadow-sm";
    const labelBase = "block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider";
    const buttonBase = "p-2 rounded-lg transition-all active:scale-90 disabled:opacity-30";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Agenda de Eventos</h1>
                    <p className="text-sm text-slate-500">Gestão de Missas Solenes e Celebrações</p>
                </div>
                {!isFormOpen && (
                    <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs shadow-lg hover:bg-primary-700 transition-all">
                        <PlusCircle size={18} /> Novo Evento
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-10 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                           <CalendarIcon className="text-primary-600" /> {editingEvent.id ? 'Editar Evento' : 'Novo Evento'}
                        </h2>
                        <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={24}/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-8">
                        {/* Seletor Hierárquico */}
                        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className={labelBase}>Arquidiocese</label>
                                <select value={selArchId} onChange={e => { setSelArchId(e.target.value); setSelDioId(''); setSelParishId(''); setSelCommId(''); }} className={inputBase}>
                                    <option value="">Selecione...</option>
                                    {ARCHDIOCESES.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Diocese</label>
                                <select disabled={!selArchId} value={selDioId} onChange={e => { setSelDioId(e.target.value); setSelParishId(''); setSelCommId(''); }} className={inputBase}>
                                    <option value="">Selecione...</option>
                                    {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Paróquia (Local Principal)*</label>
                                <select required disabled={!selDioId} value={selParishId} onChange={e => { setSelParishId(e.target.value); setSelCommId(''); }} className={inputBase}>
                                    <option value="">Selecione...</option>
                                    {filteredParishes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Capela (Opcional)</label>
                                <select disabled={!selParishId} value={selCommId} onChange={e => setSelCommId(e.target.value)} className={inputBase}>
                                    <option value="">Na Sede Paroquial</option>
                                    {filteredComms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className={labelBase}>Título do Evento*</label>
                                <input required value={editingEvent.title} onChange={e => setEditingEvent({...editingEvent, title: e.target.value})} className={inputBase} />
                            </div>
                            <div>
                                <label className={labelBase}>Tipo de Celebração</label>
                                <select value={editingEvent.type} onChange={e => setEditingEvent({...editingEvent, type: e.target.value as any})} className={inputBase}>
                                    <option>Missa</option><option>Confissão</option><option>Adoração</option><option>Festa</option><option>Grupo de Oração</option><option>Retiro</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Celebrante (Opcional)</label>
                                <select value={editingEvent.celebrantId || ''} onChange={e => setEditingEvent({...editingEvent, celebrantId: e.target.value})} className={inputBase}>
                                    <option value="">Selecione...</option>
                                    {CLERGY.map(c => <option key={c.id} value={c.id}>{c.title} {c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelBase}>Data e Hora Início*</label>
                                <input required type="datetime-local" value={editingEvent.startTime} onChange={e => setEditingEvent({...editingEvent, startTime: e.target.value})} className={inputBase} />
                            </div>
                            <div>
                                <label className={labelBase}>Data e Hora Término</label>
                                <input type="datetime-local" value={editingEvent.endTime || ''} onChange={e => setEditingEvent({...editingEvent, endTime: e.target.value})} className={inputBase} />
                            </div>
                        </div>

                        <div>
                            <label className={labelBase}>Descrição Detalhada</label>
                            <textarea rows={3} value={editingEvent.description || ''} onChange={e => setEditingEvent({...editingEvent, description: e.target.value})} className={inputBase} placeholder="Detalhes adicionais sobre o evento..." />
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                            <button type="button" onClick={handleCancel} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Cancelar</button>
                            <button type="submit" disabled={isSaving} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs shadow-xl hover:bg-primary-700 transition-all flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18}/>}
                                {editingEvent.id ? 'Salvar Alterações' : 'Publicar Evento'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-[10px] text-slate-400 font-black tracking-widest uppercase bg-slate-50/50 border-b border-slate-100">
                            <tr><th className="px-6 py-5">Status</th><th className="px-6 py-5">Evento / Local</th><th className="px-6 py-5 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedEvents.map((event) => (
                                <tr key={event.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-[9px] font-black uppercase rounded ${event.status === 'approved' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`}>
                                            {event.status === 'approved' ? 'Ativo' : 'Pendente'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">{event.title}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase">
                                            {/* Busca o nome do local (Paróquia ou Comunidade) */}
                                            {LOCATIONS.find(l => l.id === (event.communityId || event.parishId || event.ecclesialLocationId))?.name || 'Local Desconhecido'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(event)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`}><Edit size={18} /></button>
                                            <button 
                                                disabled={actionId === event.id} 
                                                onClick={() => handleDelete(event.id)} 
                                                className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`}
                                            >
                                                {actionId === event.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageEvents;
