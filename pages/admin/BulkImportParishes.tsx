
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import { Save, Search, CheckCircle, AlertTriangle, Loader2, Database, MapPin, X, ArrowRight, Upload, Filter } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../services/supabaseClient';
import { ChurchLocationType } from '../../types';

// Definição estática das bibliotecas para evitar re-renderizações infinitas
const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];
const parishTypes: ChurchLocationType[] = ['Paróquia', 'Catedral', 'Santuário', 'Basílica', 'Reitoria'];

interface ImportItem {
    originalText: string;
    status: 'idle' | 'searching' | 'found' | 'not_found' | 'error' | 'saved';
    data?: {
        name: string;
        address: string;
        city: string;
        state: string;
        neighborhood: string;
        lat: number;
        lng: number;
        placeId: string;
        imageUrl?: string;
        phone?: string;
        website?: string;
    };
    errorMsg?: string;
}

const BulkImportParishes: React.FC = () => {
    const { archdioceses, dioceses, churchLocations } = useData();
    const [rawText, setRawText] = useState('');
    const [items, setItems] = useState<ImportItem[]>([]);
    
    // Filtros
    const [selArchId, setSelArchId] = useState('');
    const [selDioId, setSelDioId] = useState('');
    const [selParishId, setSelParishId] = useState(''); // Novo filtro para Comunidades

    const [isProcessing, setIsProcessing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Referência para o serviço do Google Places
    const placesServiceRef = useRef<any>(null);
    const divRef = useRef<HTMLDivElement>(null);

    const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';
    
    const { isLoaded, loadError } = useJsApiLoader({ 
        id: 'google-map-script', 
        googleMapsApiKey: apiKey, 
        libraries,
        language: 'pt-BR'
    });

    useEffect(() => {
        if (isLoaded && !loadError && divRef.current && !placesServiceRef.current) {
            try {
                const g = (window as any).google;
                if (g && g.maps && g.maps.places) {
                    placesServiceRef.current = new g.maps.places.PlacesService(divRef.current);
                }
            } catch (err) {
                console.error("Erro ao inicializar PlacesService:", err);
            }
        }
    }, [isLoaded, loadError]);

    // Lógica de Agrupamento e Ordenação
    const groupedArchs = useMemo(() => {
        const groups: Record<string, typeof archdioceses> = {};
        archdioceses.forEach(arch => {
            const region = arch.region || 'Outros';
            if (!groups[region]) groups[region] = [];
            groups[region].push(arch);
        });
        
        // Ordena as regiões
        const sortedRegions = Object.keys(groups).sort();
        
        // Ordena as arquidioceses dentro de cada região
        const result = sortedRegions.map(region => ({
            region,
            archs: groups[region].sort((a, b) => a.name.localeCompare(b.name))
        }));
        
        return result;
    }, [archdioceses]);

    const filteredDios = useMemo(() => 
        selArchId ? dioceses.filter(d => d.archdioceseId === selArchId).sort((a,b) => a.name.localeCompare(b.name)) : [],
    [dioceses, selArchId]);

    const filteredParishes = useMemo(() => 
        selDioId ? churchLocations.filter(l => l.dioceseId === selDioId && parishTypes.includes(l.type)).sort((a,b) => a.name.localeCompare(b.name)) : [],
    [churchLocations, selDioId]);

    const handlePrepare = () => {
        if (!rawText.trim()) return;
        const lines = rawText.split('\n').filter(line => line.trim().length > 0);
        const newItems: ImportItem[] = lines.map(line => ({
            originalText: line.trim(),
            status: 'idle'
        }));
        setItems(newItems);
    };

    const processItem = (item: ImportItem): Promise<ImportItem> => {
        return new Promise((resolve) => {
            if (!placesServiceRef.current) {
                resolve({ ...item, status: 'error', errorMsg: 'Google Maps API não inicializada' });
                return;
            }

            const g = (window as any).google;
            // Refina a busca: Se tiver paróquia selecionada, busca Capelas, senão busca Igrejas
            const suffix = selParishId ? 'Capela Católica' : 'Igreja Católica';
            const query = `${item.originalText} ${suffix}`; 

            const findRequest: any = { query: query, fields: ['place_id', 'name', 'geometry'] };

            setTimeout(() => {
                try {
                    placesServiceRef.current?.findPlaceFromQuery(findRequest, (results: any[], status: any) => {
                        if (status === g.maps.places.PlacesServiceStatus.OK && results && results[0]) {
                            const placeId = results[0].place_id;
                            const detailsRequest = {
                                placeId: placeId,
                                fields: ['name', 'formatted_address', 'geometry', 'photos', 'place_id', 'address_components', 'formatted_phone_number', 'website']
                            };

                            placesServiceRef.current?.getDetails(detailsRequest, (place: any, detailStatus: any) => {
                                if (detailStatus === g.maps.places.PlacesServiceStatus.OK && place) {
                                    const components = place.address_components || [];
                                    const extract = (type: string, short = false) => {
                                        const c = components.find((comp: any) => comp.types.includes(type));
                                        return c ? (short ? c.short_name : c.long_name) : '';
                                    };

                                    // Lógica de URL Permanente para Bulk Import
                                    let permanentPhotoUrl = undefined;
                                    if (place.photos && place.photos.length > 0) {
                                        // Tenta pegar referência da propriedade interna (hacky)
                                        const photo = place.photos[0];
                                        const ref = photo.photo_reference || (photo.json && photo.json.photo_reference);
                                        if (ref) {
                                            permanentPhotoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${ref}&key=${apiKey}`;
                                        } else {
                                            permanentPhotoUrl = photo.getUrl({ maxWidth: 800 });
                                        }
                                    }

                                    resolve({
                                        ...item,
                                        status: 'found',
                                        data: {
                                            name: place.name || item.originalText,
                                            address: place.formatted_address || '',
                                            city: extract('administrative_area_level_2') || extract('locality') || 'Local Desconhecido', 
                                            state: extract('administrative_area_level_1', true) || 'BR',
                                            neighborhood: extract('sublocality_level_1') || extract('political') || extract('neighborhood') || '',
                                            lat: place.geometry?.location?.lat() || 0,
                                            lng: place.geometry?.location?.lng() || 0,
                                            placeId: place.place_id || '',
                                            imageUrl: permanentPhotoUrl,
                                            phone: place.formatted_phone_number,
                                            website: place.website
                                        }
                                    });
                                } else {
                                    resolve({ 
                                        ...item, status: 'found',
                                        data: {
                                            name: results[0].name,
                                            address: 'Endereço não detalhado',
                                            city: '', state: '', neighborhood: '',
                                            lat: results[0].geometry?.location?.lat(),
                                            lng: results[0].geometry?.location?.lng(),
                                            placeId: results[0].place_id
                                        },
                                        errorMsg: 'Detalhes incompletos' 
                                    });
                                }
                            });
                        } else {
                            resolve({ ...item, status: 'not_found', errorMsg: `Google Status: ${status}` });
                        }
                    });
                } catch (err: any) {
                    resolve({ ...item, status: 'error', errorMsg: err.message });
                }
            }, 800);
        });
    };

    const runAutoFill = async () => {
        if (!selDioId) { alert('Selecione ao menos a Diocese de destino.'); return; }
        setIsProcessing(true);
        const updatedItems = [...items];
        for (let i = 0; i < updatedItems.length; i++) {
            if (updatedItems[i].status === 'idle' || updatedItems[i].status === 'error') {
                updatedItems[i] = { ...updatedItems[i], status: 'searching' };
                setItems([...updatedItems]);
                updatedItems[i] = await processItem(updatedItems[i]);
                setItems([...updatedItems]);
            }
        }
        setIsProcessing(false);
    };

    const handleSaveAll = async () => {
        const toSave = items.filter(i => i.status === 'found' && i.data);
        if (toSave.length === 0) return;

        setIsSaving(true);
        let savedCount = 0;

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.status === 'found' && item.data) {
                // Lógica Inteligente: Se tem Paróquia selecionada, salva em Communities. Senão, salva em Parishes.
                const isCommunity = !!selParishId;
                const table = isCommunity ? 'communities' : 'parishes';
                
                const payload: any = {
                    name: item.data.name,
                    address: item.data.address,
                    city: item.data.city,
                    state: item.data.state,
                    neighborhood: item.data.neighborhood,
                    lat: item.data.lat,
                    lng: item.data.lng,
                    place_id: item.data.placeId,
                    image_url: item.data.imageUrl,
                    phone: item.data.phone,
                    status: 'approved' // Importação admin já aprova direto
                };

                if (isCommunity) {
                    payload.parish_id = selParishId;
                    payload.whatsapp = item.data.phone; // Assume whatsapp para comunidades
                } else {
                    payload.diocese_id = selDioId;
                    payload.website = item.data.website;
                }

                const { error } = await supabase.from(table).insert(payload);
                if (!error) {
                    items[i].status = 'saved';
                    savedCount++;
                } else {
                    items[i].errorMsg = error.message;
                    items[i].status = 'error';
                }
                setItems([...items]);
            }
        }
        setIsSaving(false);
        alert(`${savedCount} locais importados com sucesso!`);
    };

    const removeLine = (idx: number) => { setItems(items.filter((_, i) => i !== idx)); };

    if (loadError) return <div className="text-center py-20 text-red-500">Erro ao carregar Google Maps API.</div>;

    return (
        <div className="animate-fade-in pb-12">
            <div ref={divRef} style={{ display: 'none' }}></div> 
            
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <Database size={32} className="text-primary-600" />
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Importação de Locais em Massa</h1>
                </div>
                <p className="text-slate-500">Preencha paróquias ou comunidades automaticamente usando a base do Google.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* CONFIGURAÇÃO */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide"><Filter size={16} /> Destino dos Dados</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">1. Arquidiocese (Agrupada)</label>
                                <select 
                                    value={selArchId} 
                                    onChange={e => { setSelArchId(e.target.value); setSelDioId(''); setSelParishId(''); }} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-primary-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Selecione a Província...</option>
                                    {groupedArchs.map(group => (
                                        <optgroup key={group.region} label={`Região ${group.region}`}>
                                            {group.archs.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                        </optgroup>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">2. Diocese</label>
                                <select 
                                    value={selDioId} 
                                    onChange={e => { setSelDioId(e.target.value); setSelParishId(''); }} 
                                    disabled={!selArchId} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-slate-700 disabled:bg-slate-50"
                                >
                                    <option value="">Selecione a Diocese...</option>
                                    {filteredDios.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">3. Paróquia (Opcional)</label>
                                <select 
                                    value={selParishId} 
                                    onChange={e => setSelParishId(e.target.value)} 
                                    disabled={!selDioId} 
                                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white font-bold text-slate-700 disabled:bg-slate-50"
                                >
                                    <option value="">Deixar vazio p/ importar Paróquias</option>
                                    {filteredParishes.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.city}/{p.state})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-slate-400 mt-1.5 leading-tight">
                                    {selParishId 
                                        ? "Modo: Importando COMUNIDADES/CAPELAS para esta Paróquia." 
                                        : "Modo: Importando PARÓQUIAS para esta Diocese."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide"><Upload size={16} /> Lista de Nomes</h2>
                        <textarea 
                            value={rawText}
                            onChange={e => setRawText(e.target.value)}
                            placeholder={selParishId ? "Cole os nomes das Capelas (ex: Capela Santa Luzia)..." : "Cole os nomes das Paróquias (ex: Paróquia São José)..."}
                            className="w-full h-64 p-4 border border-slate-300 rounded-xl text-xs font-mono mb-4 focus:ring-2 focus:ring-primary-500 outline-none resize-none bg-slate-50 text-slate-900 leading-relaxed"
                        ></textarea>
                        <button 
                            onClick={handlePrepare}
                            disabled={!rawText.trim()}
                            className="w-full bg-slate-800 text-white font-bold py-3 rounded-xl hover:bg-slate-900 transition-colors disabled:opacity-50 shadow-lg active:scale-95"
                        >
                            Carregar Lista ({rawText.split('\n').filter(l=>l.trim()).length})
                        </button>
                    </div>
                </div>

                {/* PROCESSAMENTO */}
                <div className="lg:col-span-8">
                    <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden flex flex-col h-full min-h-[600px]">
                        <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <div>
                                <h2 className="font-bold text-slate-800">Fila de Processamento</h2>
                                <p className="text-xs text-slate-500">{items.length} itens na fila</p>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={runAutoFill}
                                    disabled={items.length === 0 || isProcessing || !selDioId}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-md active:scale-95 uppercase tracking-wide"
                                >
                                    {isProcessing ? <Loader2 className="animate-spin" size={16}/> : <Search size={16}/>}
                                    {isProcessing ? 'Processando...' : 'Buscar no Google'}
                                </button>
                                <button 
                                    onClick={handleSaveAll}
                                    disabled={items.filter(i => i.status === 'found').length === 0 || isSaving}
                                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-green-700 disabled:opacity-50 transition-all shadow-md active:scale-95 uppercase tracking-wide"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
                                    Salvar Encontrados
                                </button>
                            </div>
                        </div>

                        <div className="flex-grow overflow-y-auto p-0 bg-slate-50/50 custom-scrollbar">
                            {items.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                    <Database size={48} className="mb-4 opacity-20" />
                                    <p>Nenhum item carregado.</p>
                                </div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-[10px] text-slate-400 font-black uppercase bg-slate-100 border-b border-slate-200 sticky top-0 tracking-widest">
                                        <tr>
                                            <th className="px-4 py-3 w-10">#</th>
                                            <th className="px-4 py-3">Nome Original</th>
                                            <th className="px-4 py-3 text-center"><ArrowRight size={14}/></th>
                                            <th className="px-4 py-3">Resultado Google</th>
                                            <th className="px-4 py-3 text-center">Status</th>
                                            <th className="px-4 py-3 text-right">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {items.map((item, idx) => (
                                            <tr key={idx} className={`hover:bg-slate-50 transition-colors ${item.status === 'saved' ? 'bg-green-50/30' : ''}`}>
                                                <td className="px-4 py-3 text-slate-400 font-mono text-xs">{idx + 1}</td>
                                                <td className="px-4 py-3 font-medium text-slate-700 max-w-[200px] truncate" title={item.originalText}>
                                                    {item.originalText}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {item.status === 'searching' ? <Loader2 size={14} className="animate-spin text-blue-500 mx-auto"/> : null}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {item.data ? (
                                                        <div>
                                                            <p className="font-bold text-slate-900 text-xs">{item.data.name}</p>
                                                            <p className="text-[10px] text-slate-500 flex items-center gap-1"><MapPin size={10}/> {item.data.address}</p>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400 text-xs italic">- Aguardando busca -</span>
                                                    )}
                                                    {item.errorMsg && <p className="text-xs text-red-500 font-bold">{item.errorMsg}</p>}
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    {item.status === 'idle' && <span className="bg-slate-100 text-slate-500 text-[9px] px-2 py-1 rounded font-black uppercase">Pendente</span>}
                                                    {item.status === 'searching' && <span className="bg-blue-100 text-blue-600 text-[9px] px-2 py-1 rounded font-black uppercase">Buscando</span>}
                                                    {item.status === 'found' && <span className="bg-amber-100 text-amber-700 text-[9px] px-2 py-1 rounded font-black uppercase">Pronto</span>}
                                                    {item.status === 'saved' && <span className="bg-green-100 text-green-700 text-[9px] px-2 py-1 rounded font-black uppercase flex items-center justify-center gap-1"><CheckCircle size={10}/> Salvo</span>}
                                                    {item.status === 'not_found' && <span className="bg-red-100 text-red-600 text-[9px] px-2 py-1 rounded font-black uppercase">404</span>}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button onClick={() => removeLine(idx)} className="text-slate-400 hover:text-red-500 transition-colors">
                                                        <X size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BulkImportParishes;
