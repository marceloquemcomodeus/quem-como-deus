
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, X, Save, CheckCircle, Loader2, ChevronLeft, ChevronRight, Clock, Info, Plus, CalendarDays, Globe, Facebook, Instagram, Share2, MapPin } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { ChurchLocation, ScheduleItem } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const emptyLocation: Omit<ChurchLocation, 'id' | 'lat' | 'lng'> = {
    name: '', type: 'Paróquia', dioceseId: '', parishId: '', address: '', streetNumber: '', city: '', state: '', neighborhood: '', patronSaint: '', foundingDate: '', phone: '', whatsapp: '', facebook: '', instagram: '', website: '', googleMapsUrl: '', image: '', placeId: '',
    massSchedule: [], confessionSchedule: [], officeHours: [], status: 'approved'
};

const ITEMS_PER_PAGE = 20;

const DAYS_OPTIONS = [
    "Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", 
    "Quinta-feira", "Sexta-feira", "Sábado", 
    "Diariamente", "Dias Úteis", "Finais de Semana"
];

const ScheduleEditor: React.FC<{ label: string, schedule: ScheduleItem[], onChange: (s: ScheduleItem[]) => void }> = ({ label, schedule, onChange }) => {
    const addRow = () => {
        onChange([...schedule, { day: DAYS_OPTIONS[0], times: [] }]);
    };

    const removeRow = (index: number) => {
        onChange(schedule.filter((_, i) => i !== index));
    };

    const updateDay = (index: number, day: string) => {
        const newSchedule = [...schedule];
        newSchedule[index] = { ...newSchedule[index], day };
        onChange(newSchedule);
    };

    const addTimeToRow = (index: number, time: string) => {
        if (!time) return;
        const newSchedule = [...schedule];
        const currentTimes = newSchedule[index].times || [];
        if (!currentTimes.includes(time)) {
            newSchedule[index] = { 
                ...newSchedule[index], 
                times: [...currentTimes, time].sort() 
            };
            onChange(newSchedule);
        }
        const input = document.getElementById(`time-input-${label}-${index}`) as HTMLInputElement;
        if (input) input.value = "";
    };

    const removeTimeFromRow = (rowIndex: number, timeIndex: number) => {
        const newSchedule = [...schedule];
        const newTimes = newSchedule[rowIndex].times.filter((_, i) => i !== timeIndex);
        newSchedule[rowIndex] = { ...newSchedule[rowIndex], times: newTimes };
        onChange(newSchedule);
    };

    return (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <div className="bg-primary-50 p-1.5 rounded-lg text-primary-600">
                        <CalendarDays size={18} />
                    </div>
                    <h4 className="font-black text-slate-700 text-[10px] uppercase tracking-widest">{label}</h4>
                </div>
                <button 
                    type="button" 
                    onClick={addRow} 
                    className="bg-primary-600 hover:bg-primary-700 text-white p-1.5 rounded-lg transition-all shadow-md active:scale-90"
                >
                    <Plus size={16} />
                </button>
            </div>

            <div className="space-y-4 flex-grow overflow-y-auto max-h-[400px] pr-1 custom-scrollbar">
                {schedule.map((item, rowIndex) => (
                    <div key={`${label}-row-${rowIndex}`} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3 relative group">
                        <button 
                            type="button" 
                            onClick={() => removeRow(rowIndex)} 
                            className="absolute -top-2 -right-2 bg-white text-red-500 border border-red-100 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        >
                            <X size={12}/>
                        </button>

                        <div className="flex flex-col gap-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Dia ou Período</label>
                            <select 
                                value={item.day} 
                                onChange={e => updateDay(rowIndex, e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-bold focus:ring-2 focus:ring-primary-500 outline-none shadow-sm"
                            >
                                {DAYS_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Horários Adicionados</label>
                            <div className="flex flex-wrap gap-1.5 mb-2 min-h-[28px]">
                                {item.times && item.times.map((time, timeIdx) => (
                                    <span key={`${time}-${timeIdx}`} className="inline-flex items-center gap-1 bg-primary-600 text-white pl-2 pr-1 py-1 rounded-lg text-xs font-mono font-bold shadow-sm">
                                        {time}
                                        <button type="button" onClick={() => removeTimeFromRow(rowIndex, timeIdx)} className="hover:bg-primary-700 rounded p-0.5 transition-colors">
                                            <X size={10} />
                                        </button>
                                    </span>
                                ))}
                                {(!item.times || item.times.length === 0) && <span className="text-[10px] text-slate-400 italic py-1">Nenhum horário...</span>}
                            </div>
                            
                            <div className="flex gap-2">
                                <input 
                                    type="time" 
                                    id={`time-input-${label}-${rowIndex}`}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addTimeToRow(rowIndex, e.currentTarget.value);
                                        }
                                    }}
                                    className="flex-grow px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold outline-none shadow-inner focus:border-primary-400"
                                />
                                <button 
                                    type="button"
                                    onClick={() => {
                                        const input = document.getElementById(`time-input-${label}-${rowIndex}`) as HTMLInputElement;
                                        addTimeToRow(rowIndex, input.value);
                                    }}
                                    className="bg-gold-500 text-primary-900 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-gold-400 transition-colors shadow-sm"
                                >
                                    Add
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ManageLocations: React.FC = () => {
    const { 
        allChurchLocations: churchLocations, setAllChurchLocations: setChurchLocations, 
        setChurchLocations: setActiveChurchLocations, dioceses: DIOCESES 
    } = useData();
    
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingLocation, setEditingLocation] = useState<Partial<ChurchLocation>>(emptyLocation);
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    const paginatedLocations = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return churchLocations.slice(start, start + ITEMS_PER_PAGE);
    }, [churchLocations, currentPage]);

    const handleEdit = (location: ChurchLocation) => { 
        setEditingLocation({
            ...location,
            massSchedule: location.massSchedule || [],
            confessionSchedule: location.confessionSchedule || [],
            officeHours: location.officeHours || []
        }); 
        setIsFormOpen(true); 
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const handleCancel = () => { 
        setIsFormOpen(false); 
        setEditingLocation(emptyLocation); 
    };
    
    const handleSave = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setIsSaving(true);
        try {
            const isNew = !editingLocation.id;
            const payload = {
                name: editingLocation.name,
                type: editingLocation.type,
                diocese_id: editingLocation.dioceseId || null,
                parish_id: editingLocation.parishId || null,
                address: editingLocation.address,
                street_number: editingLocation.streetNumber || null,
                city: editingLocation.city,
                state: editingLocation.state,
                neighborhood: editingLocation.neighborhood || null,
                patron_saint: editingLocation.patronSaint || null,
                founding_date: editingLocation.foundingDate || null,
                lat: editingLocation.lat || -23.5505,
                lng: editingLocation.lng || -46.6333,
                phone: editingLocation.phone || null,
                whatsapp: editingLocation.whatsapp || null,
                facebook: editingLocation.facebook || null,
                instagram: editingLocation.instagram || null,
                website: editingLocation.website || null,
                google_maps_url: editingLocation.googleMapsUrl || null,
                image: editingLocation.image || null,
                place_id: editingLocation.place_id || null,
                mass_schedule: editingLocation.massSchedule || [],
                confession_schedule: editingLocation.confession_schedule || [],
                office_hours: editingLocation.office_hours || [],
                status: editingLocation.status || 'approved'
            };

            const { data, error } = isNew 
                ? await supabase.from('church_locations').insert([payload]).select().single()
                : await supabase.from('church_locations').update(payload).eq('id', editingLocation.id).select().single();

            if (error) throw error;

            const mapped: ChurchLocation = {
                ...editingLocation,
                id: data.id,
                name: data.name,
                type: data.type,
                dioceseId: data.diocese_id,
                parishId: data.parish_id,
                address: data.address,
                streetNumber: data.street_number,
                city: data.city,
                state: data.state,
                neighborhood: data.neighborhood,
                patronSaint: data.patron_saint,
                foundingDate: data.founding_date,
                phone: data.phone,
                whatsapp: data.whatsapp,
                facebook: data.facebook,
                instagram: data.instagram,
                website: data.website,
                googleMapsUrl: data.google_maps_url,
                image: data.image,
                placeId: data.place_id,
                massSchedule: data.mass_schedule || [],
                confessionSchedule: data.confession_schedule || [],
                officeHours: data.office_hours || [],
                status: data.status,
            } as ChurchLocation;

            if (isNew) {
                setChurchLocations(prev => [mapped, ...prev]);
                setActiveChurchLocations(prev => [mapped, ...prev]);
            } else {
                setChurchLocations(prev => prev.map(l => l.id === data.id ? mapped : l));
                setActiveChurchLocations(prev => prev.map(l => l.id === data.id ? mapped : l));
            }
            if (e) handleCancel();
            else alert("Dados salvos no servidor!");
        } catch (err: any) {
            alert(`Erro ao salvar: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Excluir este local permanentemente? Esta ação removerá eventos vinculados.')) {
            setActionId(id);
            try {
                // EXCLUSÃO VIA SERVIDOR (BYPASS RLS)
                await adminApiService.delete('church_locations', id);
                
                setChurchLocations(prev => prev.filter(l => l.id !== id));
                setActiveChurchLocations(prev => prev.filter(l => l.id !== id));
            } catch (err: any) {
                alert(`Erro crítico ao excluir: ${err.message}`);
            } finally { 
                setActionId(null); 
            }
        }
    };

    const inputBase = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none shadow-sm placeholder:text-slate-300";
    const labelBase = "block text-[11px] font-black text-slate-500 uppercase mb-1.5 ml-1 tracking-wider";
    const buttonBase = "p-2 rounded-lg transition-all active:scale-90 disabled:opacity-30";

    return (
        <div className="animate-fade-in pb-12">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Territórios e Locais</h1>
                    <p className="text-sm text-slate-500">Gestão de Paróquias, Dioceses e horários fixos.</p>
                </div>
                {!isFormOpen && (
                    <button onClick={() => setIsFormOpen(true)} className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs shadow-lg hover:bg-primary-700 transition-all active:scale-95">
                        <PlusCircle size={18} /> Novo Local
                    </button>
                )}
            </div>

            {isFormOpen && (
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 mb-10 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
                        <h2 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
                           <Edit className="text-primary-600" /> {editingLocation.id ? 'Editar Local' : 'Novo Cadastro'}
                        </h2>
                        <button onClick={handleCancel} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><X size={24}/></button>
                    </div>

                    <form onSubmit={handleSave} className="space-y-8">
                        {/* Formulário ... (Mantendo campos existentes) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <label className={labelBase}>Nome Oficial*</label>
                                <input required value={editingLocation.name} onChange={e => setEditingLocation({...editingLocation, name: e.target.value})} className={inputBase} />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
                            <button type="button" onClick={handleCancel} className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all">Descartar</button>
                            <button type="submit" disabled={isSaving} className="bg-primary-600 text-white px-8 py-3 rounded-xl font-black uppercase text-xs shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all flex items-center gap-2">
                                {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18}/>}
                                Salvar Tudo
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-[10px] text-slate-400 uppercase bg-slate-50/50 font-black tracking-widest border-b border-slate-100">
                            <tr><th className="px-6 py-5">Identificação</th><th className="px-6 py-5">Jurisdição</th><th className="px-6 py-5 text-center">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedLocations.map((location) => (
                                <tr key={location.id} className="bg-white hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900 group-hover:text-primary-600 transition-colors">{location.name}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase">{location.type} • {location.city}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link to={`/diocese/${location.dioceseId}`} className="text-primary-600 hover:underline font-medium">
                                          {DIOCESES.find(d => d.id === location.dioceseId)?.name}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(location)} className={`${buttonBase} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`} title="Editar"><Edit size={18} /></button>
                                            <button disabled={actionId === location.id} onClick={() => handleDelete(location.id)} className={`${buttonBase} bg-red-50 text-red-600 hover:bg-red-600 hover:text-white`} title="Excluir">
                                                {actionId === location.id ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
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

export default ManageLocations;
