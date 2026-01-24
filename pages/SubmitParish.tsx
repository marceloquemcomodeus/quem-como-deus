
import React, { useState, useMemo } from 'react';
import { useJsApiLoader, Autocomplete } from '@react-google-maps/api';
import { CheckCircle, Send, Loader2, AlertTriangle, Search, Info, Globe, MapPin, ChevronDown, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { supabase } from '../services/supabaseClient';

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];

interface VerifiedLocationData {
    name: string;
    full_address: string;
    cidade: string;
    estado: string;
    bairro: string;
    latitude: number;
    longitude: number;
    phone?: string;
    website?: string;
    photo_url?: string;
    place_id: string;
}

const SubmitParish: React.FC = () => {
    const { archdioceses: ARCHS, dioceses: DIOCESES } = useData();
    const [submitted, setSubmitted] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Seleção Hierárquica
    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');

    // Autocomplete e Google Data
    const [autocomplete, setAutocomplete] = useState<any | null>(null);
    const [verifiedLocationData, setVerifiedLocationData] = useState<VerifiedLocationData | null>(null);
    
    // Contatos manuais
    const [phoneValue, setPhoneValue] = useState('');
    const [whatsappValue, setWhatsappValue] = useState('');

    const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';
    const { isLoaded } = useJsApiLoader({ 
        id: 'google-map-script', 
        googleMapsApiKey: apiKey, 
        libraries,
        language: 'pt-BR' // FORÇA O RETORNO EM PORTUGUÊS
    });

    const filteredDios = useMemo(() => 
        selArchId ? DIOCESES.filter(d => d.archdioceseId === selArchId).sort((a,b) => a.name.localeCompare(b.name)) : [], 
    [selArchId, DIOCESES]);

    const onPlaceChanged = () => {
        if (autocomplete) {
            const place = autocomplete.getPlace();
            if (!place.geometry) return;

            const components = place.address_components || [];
            const extract = (type: string, short = false) => {
                const c = components.find((comp: any) => comp.types.includes(type));
                return c ? (short ? c.short_name : c.long_name) : '';
            };

            // URL Permanente
            let permanentUrl = undefined;
            if (place.photos && place.photos.length > 0) {
                const photo = place.photos[0];
                const ref = photo.photo_reference || (photo.json && photo.json.photo_reference);
                if (ref) permanentUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${ref}&key=${apiKey}`;
                else permanentUrl = photo.getUrl({ maxWidth: 800 });
            }

            setVerifiedLocationData({
                name: place.name || '',
                full_address: place.formatted_address || '',
                cidade: extract('administrative_area_level_2') || extract('locality'),
                estado: extract('administrative_area_level_1', true),
                bairro: extract('sublocality_level_1') || extract('political'),
                latitude: place.geometry.location?.lat() || 0,
                longitude: place.geometry.location?.lng() || 0,
                phone: place.formatted_phone_number,
                website: place.website,
                photo_url: permanentUrl,
                place_id: place.place_id || ''
            });
            setPhoneValue(place.formatted_phone_number || '');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!verifiedLocationData || !selDioId) {
            alert('Por favor, selecione a Diocese e verifique o local no campo de busca.');
            return;
        }

        setIsSaving(true);
        
        // Mapeamento para a nova tabela 'parishes'
        const payload = {
            name: verifiedLocationData.name,
            diocese_id: selDioId,
            address: verifiedLocationData.full_address,
            city: verifiedLocationData.cidade,
            state: verifiedLocationData.estado,
            neighborhood: verifiedLocationData.bairro,
            lat: verifiedLocationData.latitude,
            lng: verifiedLocationData.longitude,
            place_id: verifiedLocationData.place_id,
            website: verifiedLocationData.website || null,
            phone: phoneValue || null,
            whatsapp: whatsappValue || null,
            image_url: verifiedLocationData.photo_url || 'https://picsum.photos/800/600?random=church',
            status: 'pending'
        };

        const { error } = await supabase.from('parishes').insert(payload);
        
        if (error) {
            console.error(error);
            alert('Erro ao enviar: ' + error.message);
            setIsSaving(false);
        } else {
            setSubmitted(true);
        }
    };

    if (submitted) {
        return (
            <div className="max-w-2xl mx-auto text-center py-24 px-4 animate-fade-in">
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                <h1 className="text-4xl font-serif font-bold text-slate-900">Sugestão Enviada!</h1>
                <p className="text-slate-600 mt-4 text-lg">Agradecemos por ajudar a mapear a Igreja. O local "{verifiedLocationData?.name}" será revisado por nossa equipe.</p>
                <Link to="/" className="mt-8 inline-block bg-primary-600 text-white font-black uppercase text-xs tracking-widest py-4 px-10 rounded-2xl hover:bg-primary-700 shadow-xl shadow-primary-600/20">Voltar para a Home</Link>
            </div>
        );
    }

    const selectStyle = "appearance-none w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-primary-500 shadow-sm transition-all outline-none";
    const labelStyle = "block text-[10px] font-black text-slate-400 uppercase mb-1.5 ml-1 tracking-wider";

    return (
        <div className="bg-slate-50 py-12 min-h-screen">
            <div className="max-w-4xl mx-auto px-4">
                <header className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 tracking-tight">Cadastrar Paróquia</h1>
                    <p className="text-slate-500 mt-3 text-lg max-w-2xl mx-auto">Ajude-nos a manter o mapa da fé atualizado. Siga os passos abaixo para registrar uma nova sede paroquial.</p>
                </header>

                <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl border border-slate-200">
                    <form onSubmit={handleSubmit} className="space-y-10">
                        
                        {/* PASSO 1: HIERARQUIA */}
                        <section className="space-y-6">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="bg-gold-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm">1</div>
                                <h2 className="text-xl font-bold text-slate-800">Jurisdição Eclesiástica</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="relative">
                                    <label className={labelStyle}>Província (Arquidiocese)</label>
                                    <select required value={selArchId} onChange={e => { setSelArchId(e.target.value); setSelDioId(''); setVerifiedLocationData(null); }} className={selectStyle}>
                                        <option value="">Selecione...</option>
                                        {ARCHS.sort((a,b)=>a.name.localeCompare(b.name)).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-4 top-[38px] text-slate-400 pointer-events-none" />
                                </div>
                                <div className="relative">
                                    <label className={labelStyle}>Circunscrição (Diocese)*</label>
                                    <select required disabled={!selArchId} value={selDioId} onChange={e => setSelDioId(e.target.value)} className={`${selectStyle} disabled:opacity-50`}>
                                        <option value="">Selecione a Diocese...</option>
                                        {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                    <ChevronDown size={16} className="absolute right-4 top-[38px] text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                        </section>

                        {/* PASSO 2: BUSCA E INSTRUÇÕES */}
                        <section className="space-y-6">
                            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                                <div className="bg-gold-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-black text-sm">2</div>
                                <h2 className="text-xl font-bold text-slate-800">Identificação no Mapa</h2>
                            </div>

                            <div className="bg-primary-50/50 p-6 rounded-3xl border border-primary-100 flex gap-4">
                                <Info className="text-primary-600 shrink-0" size={24} />
                                <div className="text-sm text-primary-900 leading-relaxed">
                                    <p className="font-bold mb-1">Como buscar o local?</p>
                                    <ul className="list-disc ml-4 space-y-1 text-primary-800 opacity-90">
                                        <li>Digite o nome oficial (ex: <strong>"Paróquia São Pedro Araranguá"</strong>)</li>
                                        <li>Ou cole o link curto compartilhado do Google Maps</li>
                                        <li>Selecione a opção correta na lista que aparecerá enquanto você digita</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="relative group">
                                <label className={labelStyle}>Nome da Igreja ou Link do Maps*</label>
                                <div className="relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-600 transition-colors" size={20} />
                                    {isLoaded ? (
                                        <Autocomplete 
                                            onLoad={ac => setAutocomplete(ac)} 
                                            onPlaceChanged={onPlaceChanged}
                                            options={{ types: ['establishment'], componentRestrictions: { country: 'br' } }}
                                        >
                                            <input 
                                                disabled={!selDioId}
                                                type="text" 
                                                placeholder={selDioId ? "Comece a digitar o nome da paróquia..." : "Selecione primeiro a Diocese acima"}
                                                className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-2xl text-base focus:border-primary-500 shadow-sm transition-all outline-none disabled:bg-slate-50 disabled:cursor-not-allowed"
                                            />
                                        </Autocomplete>
                                    ) : (
                                        <div className="w-full pl-12 pr-4 py-4 bg-slate-100 rounded-2xl animate-pulse">Carregando mapa...</div>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* PREVIEW E DADOS ADICIONAIS */}
                        {verifiedLocationData && (
                            <section className="animate-fade-in-down space-y-6 pt-4">
                                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
                                    <div className="flex flex-col md:flex-row gap-6">
                                        <div className="w-full md:w-40 h-40 rounded-2xl overflow-hidden bg-slate-200 flex-shrink-0">
                                            <img src={verifiedLocationData.photo_url || 'https://picsum.photos/400/400?random=church'} className="w-full h-full object-cover" alt="Sede" />
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex items-center gap-2 text-green-600 mb-1">
                                                <CheckCircle size={14} />
                                                <span className="text-[10px] font-black uppercase tracking-widest">Local Localizado</span>
                                            </div>
                                            <h3 className="text-2xl font-serif font-bold text-slate-900 leading-tight">{verifiedLocationData.name}</h3>
                                            <p className="text-sm text-slate-500 mt-2 flex items-start gap-1.5"><MapPin size={14} className="mt-0.5" /> {verifiedLocationData.full_address}</p>
                                            
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                                                <div>
                                                    <label className={labelStyle}>Telefone Paroquial</label>
                                                    <input value={phoneValue} onChange={e => setPhoneValue(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm" placeholder="(00) 0000-0000" />
                                                </div>
                                                <div>
                                                    <label className={labelStyle}>WhatsApp para Fiéis</label>
                                                    <input value={whatsappValue} onChange={e => setWhatsappValue(e.target.value)} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm" placeholder="(00) 90000-0000" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isSaving}
                                    className="w-full bg-primary-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-primary-700 shadow-2xl shadow-primary-600/30 transition-all active:scale-[0.98] disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                                    Finalizar e Enviar para Análise
                                </button>
                            </section>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SubmitParish;
