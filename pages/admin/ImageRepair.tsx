import React, { useState, useEffect, useRef } from 'react';
import { useJsApiLoader } from '@react-google-maps/api';
import { useData } from '../../contexts/DataContext';
import { supabase } from '../../services/supabaseClient';
import { Image as ImageIcon, CheckCircle, AlertTriangle, Play, Pause, Loader2, Database, Search, SkipForward, Wrench } from 'lucide-react';

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places'];

interface RepairItem {
    id: string;
    name: string;
    table: 'archdioceses' | 'dioceses' | 'parishes' | 'communities' | 'ecclesial_locations';
    placeId: string;
    currentImage: string | null;
    status: 'pending' | 'processing' | 'fixed' | 'error' | 'skipped';
    msg?: string;
}

const ImageRepair: React.FC = () => {
    const { 
        archdioceses, dioceses, parishes, communities, ecclesialLocations,
        setArchdioceses, setDioceses, setParishes, setCommunities, setEcclesialLocations
    } = useData();

    const [items, setItems] = useState<RepairItem[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [log, setLog] = useState<string[]>([]);
    const stopSignal = useRef(false);

    // Chave de API com Fallback
    const apiKey = (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDcZKi2t-lluZMpLIyZDPRYTIoMAC5B61c';
    
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey,
        libraries,
        language: 'pt-BR'
    });

    const placesServiceRef = useRef<any>(null);
    const divRef = useRef<HTMLDivElement>(null);

    // Inicializa o Google Places Service
    useEffect(() => {
        if (isLoaded && !loadError && divRef.current && !placesServiceRef.current) {
            try {
                const g = (window as any).google;
                if (g && g.maps && g.maps.places) {
                    placesServiceRef.current = new g.maps.places.PlacesService(divRef.current);
                }
            } catch (err) {
                console.error("Erro PlacesService:", err);
                setLog(prev => [`💥 Erro ao inicializar Google Places: ${(err as any).message}`, ...prev]);
            }
        }
    }, [isLoaded, loadError]);

    // Identifica links quebrados, temporários ou vazios
    const isBrokenUrl = (url?: string | null) => {
        if (!url) return true;
        // Links antigos temporários do Google começam com lh3.googleusercontent.com
        if (url.includes('lh3.googleusercontent.com')) return true;
        // Links internos do JS API (PhotoService) - Tentamos substituir por REST limpo, mas se for o único disponível, aceitamos temporariamente
        // A estratégia é: se contém PhotoService, consideramos que pode ser melhorado, então retorna true para tentar reparar.
        if (url.includes('place/js/PhotoService')) return true;
        // Links que parecem da API mas não tem referência
        if (url.includes('googleapis.com') && !url.includes('photoreference') && !url.includes('PhotoService')) return true;
        return false;
    };

    const loadCandidates = () => {
        const candidates: RepairItem[] = [];

        const processList = (list: any[], table: RepairItem['table']) => {
            list.forEach(item => {
                const pid = item.placeId || item.place_id;
                const img = item.imageUrl || item.image_url;
                
                // Filtra: Tem PlaceID E (Imagem Ruim OU Imagem Vazia)
                if (pid && isBrokenUrl(img)) {
                    candidates.push({
                        id: item.id,
                        name: item.name,
                        table,
                        placeId: pid,
                        currentImage: img,
                        status: 'pending'
                    });
                }
            });
        };

        processList(archdioceses, 'archdioceses');
        processList(dioceses, 'dioceses');
        processList(parishes, 'parishes');
        processList(communities, 'communities');
        processList(ecclesialLocations, 'ecclesial_locations');

        setItems(candidates);
        setLog(prev => [`🔍 Busca concluída. ${candidates.length} locais precisam de reparo.`, ...prev]);
    };

    const processItem = (item: RepairItem): Promise<RepairItem> => {
        return new Promise((resolve) => {
            if (!placesServiceRef.current) {
                resolve({ ...item, status: 'error', msg: 'API Google não carregada' });
                return;
            }

            // Apenas placeId para garantir integridade do objeto retornado
            const request = { placeId: item.placeId };

            const timeoutId = setTimeout(() => {
                 resolve({ ...item, status: 'error', msg: 'Timeout na requisição Google' });
            }, 10000);

            // Delay para Rate Limiting
            setTimeout(() => {
                try {
                    placesServiceRef.current.getDetails(request, async (place: any, status: any) => {
                        clearTimeout(timeoutId);
                        
                        // Verifica Status 'OK' (string ou constante)
                        if (status === 'OK' || (window as any).google?.maps?.places?.PlacesServiceStatus?.OK === status) {
                            
                            if (place && place.photos && place.photos.length > 0) {
                                let finalUrl = '';
                                let logMsg = '';
                                
                                // Estratégia de Resgate da Imagem
                                try {
                                    const photo = place.photos[0];
                                    
                                    // 1. Tenta propriedade direta (às vezes escondida)
                                    let ref = (photo as any).photo_reference || (photo as any).json?.photo_reference;
                                    
                                    // 2. Se não achou, tenta extrair da URL gerada pelo getUrl()
                                    if (!ref) {
                                        try {
                                            const tempUrl = photo.getUrl({ maxWidth: 800 });
                                            // Padrão comum do PhotoService: ...?1s<REFERENCE>&...
                                            const match = tempUrl.match(/1s([a-zA-Z0-9\-_]+)/);
                                            if (match && match[1]) {
                                                ref = match[1];
                                            } else {
                                                // Último caso: Usa a URL temporária mesmo
                                                finalUrl = tempUrl;
                                                logMsg = '⚠️ Link Temporário (PhotoService)';
                                            }
                                        } catch (e) {
                                            console.warn("Falha no getUrl:", e);
                                        }
                                    }

                                    // Se conseguiu a referência, monta a URL REST (Permanente e Limpa)
                                    if (ref) {
                                        finalUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${ref}&key=${apiKey}`;
                                        logMsg = '✅ Link Permanente (REST API)';
                                    }
                                } catch (err) {
                                    console.error("Erro processando foto:", err);
                                }

                                if (finalUrl) {
                                    try {
                                        const { error } = await supabase
                                            .from(item.table)
                                            .update({ image_url: finalUrl })
                                            .eq('id', item.id);

                                        if (error) throw error;

                                        // Atualiza Contexto React para refletir na hora
                                        const updater = (prev: any[]) => prev.map(x => x.id === item.id ? { ...x, imageUrl: finalUrl, image_url: finalUrl } : x);
                                        if (item.table === 'archdioceses') setArchdioceses(updater);
                                        if (item.table === 'dioceses') setDioceses(updater);
                                        if (item.table === 'parishes') setParishes(updater);
                                        if (item.table === 'communities') setCommunities(updater);
                                        if (item.table === 'ecclesial_locations') setEcclesialLocations(updater);

                                        resolve({ ...item, status: 'fixed', msg: logMsg });
                                    } catch (err: any) {
                                        resolve({ ...item, status: 'error', msg: `Erro Banco: ${err.message}` });
                                    }
                                } else {
                                    resolve({ ...item, status: 'error', msg: 'Não foi possível extrair URL válida da foto' });
                                }

                            } else {
                                resolve({ ...item, status: 'skipped', msg: 'Local não possui fotos no Google Maps' });
                            }

                        } else {
                            resolve({ ...item, status: 'error', msg: `Google Status: ${status}` });
                        }
                    });
                } catch (e: any) {
                    clearTimeout(timeoutId);
                    resolve({ ...item, status: 'error', msg: `Exception: ${e.message}` });
                }
            }, 800); // 800ms delay
        });
    };

    const startRepair = async () => {
        setIsProcessing(true);
        stopSignal.current = false;
        setLog(prev => [`🚀 Iniciando reparo em lote...`, ...prev]);

        if (!apiKey) {
             setLog(prev => [`❌ ERRO CRÍTICO: Sem chave de API.`, ...prev]);
             setIsProcessing(false);
             return;
        }

        const tempItems = [...items];
        let successCount = 0;

        for (let i = 0; i < tempItems.length; i++) {
            if (stopSignal.current) break;
            if (tempItems[i].status !== 'pending') continue;

            tempItems[i].status = 'processing';
            setItems([...tempItems]);
            
            const result = await processItem(tempItems[i]);
            tempItems[i] = result;
            setItems([...tempItems]);

            if (result.status === 'fixed') {
                successCount++;
                setLog(prev => [`✅ [${result.table}] ${result.name}: ${result.msg}`, ...prev].slice(0, 50));
            } else if (result.status === 'skipped') {
                setLog(prev => [`⚠️ [${result.table}] ${result.name}: ${result.msg}`, ...prev].slice(0, 50));
            } else {
                setLog(prev => [`❌ [${result.table}] ${result.name}: ${result.msg}`, ...prev].slice(0, 50));
            }

            setProgress(Math.round(((i + 1) / tempItems.length) * 100));
        }

        setIsProcessing(false);
        setLog(prev => [`🏁 Processo finalizado. ${successCount} imagens corrigidas.`, ...prev]);
        if (successCount > 0) alert(`${successCount} locais foram atualizados!`);
    };

    const stopRepair = () => {
        stopSignal.current = true;
        setIsProcessing(false);
        setLog(prev => ['⚠️ Processo interrompido.', ...prev]);
    };

    if (loadError) {
        return <div className="p-10 text-center text-red-500 font-bold">Falha ao carregar API Google Maps.</div>;
    }

    return (
        <div className="animate-fade-in pb-12">
            <div ref={divRef}></div>
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <Wrench size={32} className="text-primary-600" />
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Reparo de Imagens (Google Maps)</h1>
                </div>
                <p className="text-slate-500">
                    Atualiza automaticamente links de imagens expirados para links permanentes usando a API do Google Places.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Painel de Controle */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Database size={18} /> Diagnóstico
                        </h3>
                        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                            Varre o banco de dados por locais com Place ID mas sem imagem válida. Tenta extrair a referência permanente ou usa o link temporário como fallback.
                        </p>
                        
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={loadCandidates}
                                disabled={isProcessing}
                                className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors disabled:opacity-50 text-sm"
                            >
                                <Search size={16} /> 1. Buscar Locais Quebrados
                            </button>
                            
                            {!isProcessing ? (
                                <button 
                                    onClick={startRepair}
                                    disabled={items.length === 0}
                                    className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white font-bold py-3 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-lg active:scale-95 text-sm"
                                >
                                    <Play size={16} /> 2. Iniciar Reparo em Massa
                                </button>
                            ) : (
                                <button 
                                    onClick={stopRepair}
                                    className="w-full flex items-center justify-center gap-2 bg-red-500 text-white font-bold py-3 rounded-xl hover:bg-red-600 transition-colors shadow-lg active:scale-95 text-sm"
                                >
                                    <Pause size={16} /> Parar Processo
                                </button>
                            )}
                        </div>

                        {items.length > 0 && (
                            <div className="mt-6 pt-6 border-t border-slate-100">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold text-slate-500 uppercase">Progresso</span>
                                    <span className="text-xs font-bold text-primary-600">{progress}%</span>
                                </div>
                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                    <div className="bg-primary-500 h-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                </div>
                                <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-wider">
                                    <span>{items.filter(i => i.status === 'fixed').length} Corrigidos</span>
                                    <span>{items.filter(i => i.status === 'error').length} Erros</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Lista e Logs */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Console Log */}
                    <div className="bg-slate-900 rounded-3xl shadow-xl border border-slate-800 overflow-hidden flex flex-col h-48">
                        <div className="p-3 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
                            <h2 className="font-bold text-slate-400 text-[10px] uppercase tracking-widest flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></div>
                                Console de Atividade
                            </h2>
                        </div>
                        <div className="flex-grow overflow-y-auto p-4 font-mono text-[10px] space-y-1 custom-scrollbar bg-slate-900">
                            {log.length === 0 && <span className="text-slate-600 opacity-50">Aguardando início...</span>}
                            {log.map((l, i) => <div key={i} className={`border-b border-slate-800/30 pb-0.5 mb-0.5 ${l.includes('✅') ? 'text-green-400' : l.includes('⚠️') ? 'text-amber-400' : l.includes('❌') ? 'text-red-400' : 'text-slate-300'}`}>{l}</div>)}
                        </div>
                    </div>

                    {/* Tabela de Itens */}
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[500px]">
                        <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                            <h2 className="font-bold text-slate-800">Fila de Reparo</h2>
                            <span className="text-xs font-bold bg-slate-200 text-slate-600 px-2 py-1 rounded-lg">{items.length} itens</span>
                        </div>
                        <div className="flex-grow overflow-y-auto custom-scrollbar">
                            <table className="w-full text-sm text-left">
                                <thead className="text-[10px] text-slate-400 font-black uppercase bg-slate-100 border-b border-slate-200 sticky top-0">
                                    <tr>
                                        <th className="px-6 py-3">Local</th>
                                        <th className="px-6 py-3">Tipo</th>
                                        <th className="px-6 py-3 text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {items.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="py-20 text-center text-slate-400">
                                                <Database size={32} className="mx-auto mb-2 opacity-20"/>
                                                Clique em "Buscar Locais" para começar.
                                            </td>
                                        </tr>
                                    ) : (
                                        items.map((item) => (
                                            <tr key={item.id} className="hover:bg-slate-50">
                                                <td className="px-6 py-3 font-medium text-slate-700">
                                                    {item.name}
                                                    <div className="text-[10px] text-slate-400 font-mono">{item.placeId}</div>
                                                </td>
                                                <td className="px-6 py-3">
                                                    <span className="text-[10px] font-bold uppercase text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                                        {item.table.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3 text-center">
                                                    {item.status === 'pending' && <span className="text-slate-400 text-xs">Pendente</span>}
                                                    {item.status === 'processing' && <Loader2 size={16} className="animate-spin text-blue-500 mx-auto" />}
                                                    {item.status === 'fixed' && <CheckCircle size={16} className="text-green-500 mx-auto" />}
                                                    {item.status === 'skipped' && <SkipForward size={16} className="text-amber-500 mx-auto" title={item.msg} />}
                                                    {item.status === 'error' && <AlertTriangle size={16} className="text-red-500 mx-auto" title={item.msg} />}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImageRepair;