
import React, { useState, useMemo } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, Send, Info, User, DollarSign, Link as LinkIcon, Edit, Globe, Map, Building, ChevronDown, Loader2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { Link } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { Event, ChurchLocationType } from '../types';
import { supabase } from '../services/supabaseClient';

const PARISH_TYPES: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

const SubmitEvent: React.FC = () => {
    const { 
        churchLocations: LOCATIONS, clergy: CLERGY, setAllEvents,
        archdioceses: ARCHDIOCESES, dioceses: DIOCESES
    } = useData();
    
    const [submitted, setSubmitted] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Estados da Hierarquia
    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');
    const [selParishId, setSelParishId] = useState('');
    const [selCommId, setSelCommId] = useState('');

    const [formState, setFormState] = useState({
        title: '',
        type: 'Missa',
        startTime: new Date().toISOString().slice(0, 16),
        endTime: '',
        celebrantId: '',
        description: '',
        image: ''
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

    // Filtragem Hierárquica
    const filteredDios = useMemo(() => selArchId ? DIOCESES.filter(d => d.archdioceseId === selArchId).sort((a,b) => a.name.localeCompare(b.name)) : [], [selArchId, DIOCESES]);
    const filteredParishes = useMemo(() => selDioId ? LOCATIONS.filter(l => l.dioceseId === selDioId && PARISH_TYPES.includes(l.type)).sort((a,b) => a.name.localeCompare(b.name)) : [], [selDioId, LOCATIONS]);
    const filteredComms = useMemo(() => selParishId ? LOCATIONS.filter(l => l.parishId === selParishId).sort((a,b) => a.name.localeCompare(b.name)) : [], [selParishId, LOCATIONS]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Determina se é evento de Paróquia ou Comunidade para preencher a FK correta
        const isCommunityEvent = !!selCommId;
        const finalLocationId = selCommId || selParishId;

        if (!finalLocationId) {
            alert("Por favor, selecione o local do evento.");
            return;
        }

        setIsSaving(true);
        try {
            // Nova estrutura da tabela 'events' exige parish_id ou community_id
            const eventPayload = {
                title: formState.title,
                type: formState.type,
                // Chaves estrangeiras condicionais
                parish_id: isCommunityEvent ? null : selParishId,
                community_id: isCommunityEvent ? selCommId : null,
                
                celebrant_id: formState.celebrantId || null,
                start_time: new Date(formState.startTime).toISOString(),
                end_time: formState.endTime ? new Date(formState.endTime).toISOString() : null,
                description: formState.description || null,
                image_url: formState.image || null, // Novo nome de coluna
                status: 'pending',
                is_recurring: false,
                is_banner_featured: false
            };

            const { data, error } = await supabase.from('events').insert(eventPayload).select().single();
            if (error) throw error;

            const newEvent: Event = {
                id: data.id,
                title: data.title,
                type: data.type,
                locationId: finalLocationId, // Para UI local
                parishId: data.parish_id,
                communityId: data.community_id,
                startTime: data.start_time,
                endTime: data.end_time,
                celebrantId: data.celebrant_id,
                image: data.image_url,
                description: data.description,
                status: data.status,
                isRecurring: data.is_recurring || false,
                isBannerFeatured: data.is_banner_featured || false,
            };
            setAllEvents(prev => [newEvent, ...prev]);
            setSubmitted(true);
        } catch (err: any) {
            console.error(err);
            alert('Erro ao enviar evento: ' + err.message);
        } finally {
            setIsSaving(false);
        }
    };
    
    const previewEvent: Event = {
        id: 'preview',
        title: formState.title || 'Título do Evento',
        type: formState.type as Event['type'] || 'Missa',
        startTime: formState.startTime || new Date().toISOString(),
        locationId: selCommId || selParishId || LOCATIONS[0]?.id,
        celebrantId: formState.celebrantId || CLERGY[0]?.id,
        image: formState.image || 'https://picsum.photos/800/400?random=299',
        status: 'pending',
        isRecurring: false,
        isBannerFeatured: false
    };

    if (submitted) {
        return (
            <div className="max-w-2xl mx-auto text-center py-20 px-4 animate-fade-in">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h1 className="text-3xl font-serif font-bold text-slate-900">Evento Enviado para Análise!</h1>
                <p className="text-slate-600 mt-2 max-w-lg mx-auto">
                    Recebemos os detalhes do seu evento. Nossa equipe irá revisá-lo e, se aprovado, ele aparecerá na agenda do portal.
                </p>
                <Link to="/agenda" className="mt-6 inline-block bg-primary-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors">
                    Ver a Agenda
                </Link>
            </div>
        );
    }
    
    const inputStyle = "block w-full bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all";
    const selectHierStyle = "appearance-none block w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-primary-500 focus:bg-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed";
    const labelStyle = "block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider";

    return (
        <div className="bg-slate-50 py-12 pb-24">
            <div className="max-w-6xl mx-auto px-4">
                <header className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 leading-tight">Divulgue um Evento</h1>
                    <p className="text-slate-500 mt-2 text-lg">
                        Promova festas, retiros e celebrações extraordinárias da sua comunidade.
                    </p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    {/* Form */}
                    <div className="lg:col-span-8 bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            
                            <section className="space-y-4">
                                <h2 className="text-lg font-bold text-primary-900 border-b border-slate-100 pb-2">1. O que será celebrado?</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <label className={labelStyle}>Título do Evento*</label>
                                        <input name="title" value={formState.title} onChange={handleInputChange} type="text" placeholder="Ex: Festa de São Miguel Arcanjo" className={`${inputStyle} px-4 py-3`} required />
                                    </div>
                                    <div>
                                        <label className={labelStyle}>Tipo de Evento*</label>
                                        <select name="type" value={formState.type} onChange={handleInputChange} className={`${inputStyle} py-3 px-4`} required>
                                            <option>Missa</option><option>Confissão</option><option>Adoração</option><option>Festa</option><option>Grupo de Oração</option><option>Retiro</option>
                                        </select>
                                    </div>
                                     <div>
                                        <label className={labelStyle}>Celebrante (Opcional)</label>
                                        <select name="celebrantId" value={formState.celebrantId} onChange={handleInputChange} className={`${inputStyle} py-3 px-4`}>
                                            <option value="">Selecione um celebrante...</option>
                                            {CLERGY.sort((a,b)=>a.name.localeCompare(b.name)).map(c => <option key={c.id} value={c.id}>{c.title} {c.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                                <h2 className="text-lg font-bold text-primary-900 flex items-center gap-2 mb-2">
                                    <MapPin size={20} className="text-gold-600" /> 2. Onde acontecerá?
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="relative">
                                        <label className={labelStyle}>Província (Arquidiocese)</label>
                                        <select value={selArchId} onChange={e => { setSelArchId(e.target.value); setSelDioId(''); setSelParishId(''); setSelCommId(''); }} className={selectHierStyle}>
                                            <option value="">Brasil (Todas)</option>
                                            {groupedArchs.map(group => (
                                                <optgroup key={group.region} label={`Região ${group.region}`}>
                                                    {group.archs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                                </optgroup>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-3 top-[38px] text-slate-400 pointer-events-none" />
                                    </div>
                                    <div className="relative">
                                        <label className={labelStyle}>Circunscrição (Diocese)</label>
                                        <select disabled={!selArchId} value={selDioId} onChange={e => { setSelDioId(e.target.value); setSelParishId(''); setSelCommId(''); }} className={selectHierStyle}>
                                            <option value="">Selecione a Diocese...</option>
                                            {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-3 top-[38px] text-slate-400 pointer-events-none" />
                                    </div>
                                    <div className="relative">
                                        <label className={labelStyle}>Paróquia / Santuário*</label>
                                        <select required disabled={!selDioId} value={selParishId} onChange={e => { setSelParishId(e.target.value); setSelCommId(''); }} className={selectHierStyle}>
                                            <option value="">Selecione a Paróquia...</option>
                                            {filteredParishes.map(p => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name} ({p.city}/{p.state})
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-3 top-[38px] text-slate-400 pointer-events-none" />
                                    </div>
                                    <div className="relative">
                                        <label className={labelStyle}>Comunidade / Capela (Opcional)</label>
                                        <select disabled={!selParishId} value={selCommId} onChange={e => setSelCommId(e.target.value)} className={selectHierStyle}>
                                            <option value="">Ocorrerá na Sede Principal</option>
                                            {filteredComms.map(c => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name} ({c.neighborhood || c.city})
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown size={16} className="absolute right-3 top-[38px] text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-lg font-bold text-primary-900 border-b border-slate-100 pb-2">3. Quando e como?</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div><label className={labelStyle}>Início*</label><input name="startTime" value={formState.startTime} onChange={handleInputChange} type="datetime-local" className={`${inputStyle} px-4 py-3`} required /></div>
                                    <div><label className={labelStyle}>Término (Opcional)</label><input name="endTime" value={formState.endTime} onChange={handleInputChange} type="datetime-local" className={`${inputStyle} px-4 py-3`} /></div>
                                    <div className="md:col-span-2"><label className={labelStyle}>URL da Imagem Ilustrativa</label><input name="image" value={formState.image} onChange={handleInputChange} type="url" placeholder="https://..." className={`${inputStyle} px-4 py-3`} /></div>
                                    <div className="md:col-span-2"><label className={labelStyle}>Mensagem para os Peregrinos</label><textarea name="description" value={formState.description} onChange={handleInputChange} placeholder="Ex: Pedimos que tragam flores..." rows={4} className={`${inputStyle} px-4 py-3`}></textarea></div>
                                </div>
                            </section>

                            <div className="space-y-4">
                                <div className="bg-gold-50 p-5 rounded-2xl border border-gold-100 flex gap-4">
                                    <Info className="text-gold-600 shrink-0" size={24} />
                                    <p className="text-xs text-gold-800 font-medium leading-relaxed">
                                        Seu evento passará por uma triagem da nossa curadoria digital antes de ser exibido publicamente na agenda do portal.
                                    </p>
                                </div>

                                <button type="submit" disabled={isSaving} className="w-full bg-primary-600 text-white font-black uppercase text-xs tracking-widest py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-xl shadow-primary-600/20 active:scale-[0.98] disabled:opacity-50">
                                    {isSaving ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                                    Enviar para Revisão
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Preview */}
                    <aside className="lg:col-span-4 space-y-6 sticky top-24 self-start">
                        <div className="flex items-center gap-2 px-2 text-slate-500">
                           <Edit size={16}/> 
                           <span className="font-black text-[10px] uppercase tracking-widest">Pré-visualização Digital</span>
                        </div>
                        <EventCard event={previewEvent} />
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default SubmitEvent;
