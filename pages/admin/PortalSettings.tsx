
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Map, Save, Globe, Edit, X, Search, Loader2, Info, Phone, Link as LinkIcon, MapPin, Building2, ImageIcon, Mail, Facebook, Instagram, Clock } from 'lucide-react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { Archdiocese, Diocese } from '../../types';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];

const SettingsCard: React.FC<{ title: string; icon: React.ReactNode; onAdd?: () => void; children: React.ReactNode }> = ({ title, icon, onAdd, children }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
        <div className="p-6 bg-white border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                {icon} {title}
            </h2>
            {onAdd && (
                <button onClick={onAdd} className="flex items-center gap-2 bg-primary-50 text-primary-700 hover:bg-primary-100 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors">
                    <Plus size={14} /> Adicionar
                </button>
            )}
        </div>
        <div className="p-6">{children}</div>
    </div>
);

const PortalSettings: React.FC = () => {
    const { archdioceses, setArchdioceses, dioceses, setDioceses } = useData();
    const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';
    const { isLoaded } = useJsApiLoader({ 
        id: 'google-map-script', 
        googleMapsApiKey: apiKey, 
        libraries,
        language: 'pt-BR' // FIX: FORÇA PT-BR
    });
    const [autocomplete, setAutocomplete] = useState<any | null>(null);

    const [editingArch, setEditingArch] = useState<Partial<Archdiocese & { image_url?: string, curia_hours?: string }> | null>(null);
    const [editingDio, setEditingDio] = useState<Partial<Diocese & { image_url?: string, curia_hours?: string }> | null>(null);
    
    const [archSearch, setArchSearch] = useState('');
    const [dioSearch, setDioSearch] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [actionId, setActionId] = useState<string | null>(null);

    const filteredArchs = useMemo(() => archdioceses.filter(a => a.name.toLowerCase().includes(archSearch.toLowerCase())).sort((a,b) => a.name.localeCompare(b.name)), [archdioceses, archSearch]);
    const filteredDios = useMemo(() => dioceses.filter(d => d.name.toLowerCase().includes(dioSearch.toLowerCase())).sort((a,b) => a.name.localeCompare(b.name)), [dioceses, dioSearch]);

    const handlePlaceChanged = (type: 'arch' | 'dio') => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;
            const address = place.formatted_address || '';
            const phone = place.formatted_phone_number || '';
            const website = place.website || '';
            const photoUrl = place.photos && place.photos.length > 0 ? place.photos[0].getUrl({ maxWidth: 800 }) : '';
            const state = place.address_components?.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name || '';

            if (type === 'arch' && editingArch) {
                setEditingArch(prev => ({ ...prev, address, phone: phone || prev?.phone, website: website || prev?.website, state: state || prev?.state, image_url: photoUrl || prev?.image_url }));
            } else if (type === 'dio' && editingDio) {
                setEditingDio(prev => ({ ...prev, address, phone: phone || prev?.phone, website: website || prev?.website, image_url: photoUrl || prev?.image_url }));
            }
        }
    };

    const handleSaveArch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingArch) return;
        setIsSaving(true);
        try {
            const payload = {
                name: editingArch.name, region: editingArch.region, state: editingArch.state, bio: editingArch.bio,
                address: editingArch.address, phone: editingArch.phone, website: editingArch.website,
                image_url: editingArch.image_url, email: editingArch.email, facebook: editingArch.facebook, instagram: editingArch.instagram,
                curia_hours: editingArch.curia_hours // Added
            };
            let resultData;
            if (editingArch.id) {
                const { data, error } = await supabase.from('archdioceses').update(payload).eq('id', editingArch.id).select().single();
                if (error) throw error;
                resultData = data;
                setArchdioceses(prev => prev.map(a => a.id === resultData.id ? resultData : a));
            } else {
                const { data, error } = await supabase.from('archdioceses').insert(payload).select().single();
                if (error) throw error;
                resultData = data;
                setArchdioceses(prev => [resultData, ...prev]);
            }
            setEditingArch(null);
        } catch (err: any) { alert(err.message); } finally { setIsSaving(false); }
    };

    const handleSaveDio = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingDio) return;
        setIsSaving(true);
        try {
            const payload = {
                name: editingDio.name, archdiocese_id: editingDio.archdioceseId, bio: editingDio.bio,
                address: editingDio.address, phone: editingDio.phone, website: editingDio.website,
                image_url: editingDio.image_url, email: editingDio.email, facebook: editingDio.facebook, instagram: editingDio.instagram,
                curia_hours: editingDio.curia_hours // Added
            };
            let resultData;
            if (editingDio.id) {
                const { data, error } = await supabase.from('dioceses').update(payload).eq('id', editingDio.id).select().single();
                if (error) throw error;
                resultData = data;
                setDioceses(prev => prev.map(d => d.id === resultData.id ? { ...resultData, archdioceseId: resultData.archdiocese_id } : d));
            } else {
                const { data, error } = await supabase.from('dioceses').insert(payload).select().single();
                if (error) throw error;
                resultData = data;
                setDioceses(prev => [{ ...resultData, archdioceseId: resultData.archdiocese_id }, ...prev]);
            }
            setEditingDio(null);
        } catch (err: any) { alert(err.message); } finally { setIsSaving(false); }
    };

    const inputBase = "w-full px-4 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:ring-2 focus:ring-primary-500 outline-none";
    const labelBase = "block text-[10px] font-black text-slate-400 uppercase mb-1 ml-1 tracking-wider";

    return (
        <div className="animate-fade-in space-y-8 pb-12 relative">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Configurações de Hierarquia</h1>

            {/* MODAL ARQUIDIOCESE */}
            {editingArch && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-down max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Globe size={20} className="text-primary-600" /> {editingArch.id ? 'Editar' : 'Nova'} Arquidiocese</h3>
                            <button onClick={() => setEditingArch(null)} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSaveArch} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className={labelBase}>Nome Oficial*</label>
                                    <input required value={editingArch.name} onChange={e => setEditingArch({...editingArch, name: e.target.value})} className={inputBase} />
                                </div>
                                <div>
                                    <label className={labelBase}>Região CNBB</label>
                                    <select value={editingArch.region} onChange={e => setEditingArch({...editingArch, region: e.target.value as any})} className={inputBase}>
                                        <option>Norte</option><option>Nordeste</option><option>Centro-Oeste</option><option>Sudeste</option><option>Sul</option>
                                    </select>
                                </div>
                                <div><label className={labelBase}>UF*</label><input required maxLength={2} value={editingArch.state} onChange={e => setEditingArch({...editingArch, state: e.target.value.toUpperCase()})} className={inputBase} /></div>
                            </div>
                            <div><label className={labelBase}>História (Bio)</label><textarea value={editingArch.bio || ''} onChange={e => setEditingArch({...editingArch, bio: e.target.value})} className={`${inputBase} h-24`} /></div>
                            
                            <div className="border-t border-slate-100 pt-4 space-y-4">
                                <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                {isLoaded && <Autocomplete onLoad={ac => setAutocomplete(ac)} onPlaceChanged={() => handlePlaceChanged('arch')}><input value={editingArch.address || ''} onChange={e => setEditingArch({...editingArch, address: e.target.value})} className={`${inputBase} pl-10`} placeholder="Buscar Sede no Google Maps..." /></Autocomplete>}</div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div><label className={labelBase}>Telefone</label><input value={editingArch.phone || ''} onChange={e => setEditingArch({...editingArch, phone: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Website</label><input value={editingArch.website || ''} onChange={e => setEditingArch({...editingArch, website: e.target.value})} className={inputBase} /></div>
                                    <div className="md:col-span-2"><label className={labelBase}>URL Foto</label><input value={editingArch.image_url || ''} onChange={e => setEditingArch({...editingArch, image_url: e.target.value})} className={inputBase} /></div>
                                    <div className="md:col-span-2">
                                        <label className={labelBase}>Horário de Atendimento da Cúria</label>
                                        <input value={editingArch.curia_hours || ''} onChange={e => setEditingArch({...editingArch, curia_hours: e.target.value})} className={inputBase} placeholder="Ex: Seg a Sex, 08h às 17h" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div><label className={labelBase}>Email</label><input value={editingArch.email || ''} onChange={e => setEditingArch({...editingArch, email: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Facebook</label><input value={editingArch.facebook || ''} onChange={e => setEditingArch({...editingArch, facebook: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Instagram</label><input value={editingArch.instagram || ''} onChange={e => setEditingArch({...editingArch, instagram: e.target.value})} className={inputBase} /></div>
                                </div>
                            </div>
                            <button type="submit" disabled={isSaving} className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold flex justify-center gap-2">{isSaving ? <Loader2 className="animate-spin" /> : <Save />} Salvar</button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DIOCESE */}
            {editingDio && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fade-in-down max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2"><Map size={20} className="text-primary-600" /> {editingDio.id ? 'Editar' : 'Nova'} Diocese</h3>
                            <button onClick={() => setEditingDio(null)} className="text-slate-400 hover:text-red-500"><X size={20}/></button>
                        </div>
                        <form onSubmit={handleSaveDio} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2"><label className={labelBase}>Nome da Diocese*</label><input required value={editingDio.name} onChange={e => setEditingDio({...editingDio, name: e.target.value})} className={inputBase} /></div>
                                <div className="md:col-span-2"><label className={labelBase}>Província*</label><select value={editingDio.archdioceseId} onChange={e => setEditingDio({...editingDio, archdioceseId: e.target.value})} className={inputBase}>{archdioceses.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                            </div>
                            <div><label className={labelBase}>Bio</label><textarea value={editingDio.bio || ''} onChange={e => setEditingDio({...editingDio, bio: e.target.value})} className={`${inputBase} h-24`} /></div>
                            
                            <div className="border-t border-slate-100 pt-4 space-y-4">
                                <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                {isLoaded && <Autocomplete onLoad={ac => setAutocomplete(ac)} onPlaceChanged={() => handlePlaceChanged('dio')}><input value={editingDio.address || ''} onChange={e => setEditingDio({...editingDio, address: e.target.value})} className={`${inputBase} pl-10`} placeholder="Buscar Sede no Google Maps..." /></Autocomplete>}</div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div><label className={labelBase}>Telefone</label><input value={editingDio.phone || ''} onChange={e => setEditingDio({...editingDio, phone: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Website</label><input value={editingDio.website || ''} onChange={e => setEditingDio({...editingDio, website: e.target.value})} className={inputBase} /></div>
                                    <div className="md:col-span-2"><label className={labelBase}>URL Foto</label><input value={editingDio.image_url || ''} onChange={e => setEditingDio({...editingDio, image_url: e.target.value})} className={inputBase} /></div>
                                    <div className="md:col-span-2">
                                        <label className={labelBase}>Horário de Atendimento da Cúria</label>
                                        <input value={editingDio.curia_hours || ''} onChange={e => setEditingDio({...editingDio, curia_hours: e.target.value})} className={inputBase} placeholder="Ex: Seg a Sex, 08h às 17h" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <div><label className={labelBase}>Email</label><input value={editingDio.email || ''} onChange={e => setEditingDio({...editingDio, email: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Facebook</label><input value={editingDio.facebook || ''} onChange={e => setEditingDio({...editingDio, facebook: e.target.value})} className={inputBase} /></div>
                                    <div><label className={labelBase}>Instagram</label><input value={editingDio.instagram || ''} onChange={e => setEditingDio({...editingDio, instagram: e.target.value})} className={inputBase} /></div>
                                </div>
                            </div>
                            <button type="submit" disabled={isSaving} className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold flex justify-center gap-2">{isSaving ? <Loader2 className="animate-spin" /> : <Save />} Salvar</button>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* LISTAS EXISTENTES (Sem alterações) */}
                <SettingsCard title="Arquidioceses" icon={<Globe size={20} className="text-primary-600" />} onAdd={() => setEditingArch({ id: '', name: '', region: 'Sudeste', state: '' })}>
                    <input 
                        type="text" 
                        value={archSearch} 
                        onChange={e => setArchSearch(e.target.value)} 
                        placeholder="Pesquisar..." 
                        className="w-full mb-4 px-4 py-3 border border-slate-200 rounded-xl text-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm transition-all" 
                    />
                    <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto custom-scrollbar border border-slate-100 rounded-xl">
                        {filteredArchs.map(arch => (
                            <div key={arch.id} className="p-4 flex justify-between items-center group hover:bg-slate-50">
                                <div><h4 className="font-bold text-slate-900 text-sm">{arch.name}</h4><p className="text-[10px] text-slate-400 font-bold uppercase">{arch.region}</p></div>
                                <button onClick={() => setEditingArch(arch)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                            </div>
                        ))}
                    </div>
                </SettingsCard>

                <SettingsCard title="Dioceses" icon={<Map size={20} className="text-primary-600" />} onAdd={() => setEditingDio({ id: '', name: '', archdioceseId: archdioceses[0]?.id || '' })}>
                    <input 
                        type="text" 
                        value={dioSearch} 
                        onChange={e => setDioSearch(e.target.value)} 
                        placeholder="Pesquisar..." 
                        className="w-full mb-4 px-4 py-3 border border-slate-200 rounded-xl text-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm transition-all" 
                    />
                    <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto custom-scrollbar border border-slate-100 rounded-xl">
                        {filteredDios.map(dio => (
                            <div key={dio.id} className="p-4 flex justify-between items-center group hover:bg-slate-50">
                                <div><h4 className="font-bold text-slate-900 text-sm">{dio.name}</h4></div>
                                <button onClick={() => setEditingDio(dio)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit size={16} /></button>
                            </div>
                        ))}
                    </div>
                </SettingsCard>
            </div>
        </div>
    );
};

export default PortalSettings;
