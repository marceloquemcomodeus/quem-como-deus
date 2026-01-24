
import React, { useState } from 'react';
import { Save, Upload, CheckCircle, AlertTriangle, Loader2, FileJson, Copy, Info, Link as LinkIcon } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { DailyLiturgy } from '../../types';

const BulkImportLiturgia: React.FC = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const [progress, setProgress] = useState({ current: 0, total: 0 });

    const exampleFormat = `[
  {
    "date": "2025-01-24",
    "season": "Tempo Comum",
    "liturgical_color": "Verde",
    "first_reading": { "reference": "Hb 8, 6-13" },
    "psalm": { "reference": "Sl 84", "response": "Mostrai-nos, ó Senhor..." },
    "gospel": { "reference": "Mc 3, 13-19" },
    "external_link": "https://www.cnbb.org.br/liturgia-diaria/sao-francisco-de-sales-24-01-2025"
  },
  {
    "date": "2025-01-25",
    "season": "Conversão de São Paulo",
    "liturgical_color": "Branco",
    "first_reading": { "reference": "At 22, 3-16" },
    "psalm": { "reference": "Sl 116" },
    "gospel": { "reference": "Mc 16, 15-18" }
  }
]`;

    const copyExample = () => {
        navigator.clipboard.writeText(exampleFormat);
        alert("Formato de exemplo copiado para a área de transferência!");
    };

    const handleImport = async () => {
        setLogs([]);
        setProgress({ current: 0, total: 0 });
        setIsProcessing(true);

        try {
            const parsedData = JSON.parse(jsonInput);
            
            if (!Array.isArray(parsedData)) {
                throw new Error("O JSON deve ser uma lista (array) de objetos [...]");
            }

            setProgress({ current: 0, total: parsedData.length });
            const newLogs: string[] = [];

            for (let i = 0; i < parsedData.length; i++) {
                const item = parsedData[i];
                const index = i + 1;

                // Validação básica
                if (!item.date || !item.first_reading?.reference || !item.gospel?.reference) {
                    newLogs.push(`❌ Item ${index}: Ignorado (Data, ref. 1ª Leitura ou ref. Evangelho ausentes).`);
                    setLogs([...newLogs]);
                    continue;
                }

                try {
                    const payload: DailyLiturgy = {
                        date: item.date,
                        season: item.season || 'Tempo Comum',
                        liturgical_color: item.liturgical_color || 'Verde',
                        first_reading: {
                            reference: item.first_reading.reference,
                            text: item.first_reading.text || '' // Opcional
                        },
                        psalm: {
                            reference: item.psalm?.reference || '',
                            response: item.psalm?.response || '',
                            text: item.psalm?.text || '' // Opcional
                        },
                        second_reading: item.second_reading?.reference ? {
                            reference: item.second_reading.reference,
                            text: item.second_reading.text || '' // Opcional
                        } : null,
                        gospel: {
                            reference: item.gospel.reference,
                            acclamation: item.gospel.acclamation || '',
                            text: item.gospel.text || '' // Opcional
                        },
                        reflection: item.reflection || '',
                        external_link: item.external_link || '' // Opcional: Se vazio, o front usa o link geral
                    };

                    const { error } = await supabase
                        .from('daily_liturgies')
                        .upsert(payload, { onConflict: 'date' });

                    if (error) throw error;

                    newLogs.push(`✅ ${item.date}: Importado com sucesso.`);
                } catch (err: any) {
                    newLogs.push(`❌ ${item.date}: Erro ao salvar - ${err.message}`);
                }

                setProgress({ current: index, total: parsedData.length });
                setLogs([...newLogs]);
            }

            newLogs.push("🏁 Processo finalizado.");
            setLogs([...newLogs]);

        } catch (error: any) {
            setLogs(prev => [...prev, `💥 Erro Crítico: JSON inválido. ${error.message}`]);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="animate-fade-in pb-12">
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <Upload size={32} className="text-primary-600" />
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Importação de Liturgia</h1>
                </div>
                <p className="text-slate-500">Importe múltiplos dias de uma só vez com referências bíblicas.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Input Area */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wide">
                                <FileJson size={16} /> JSON Input
                            </h2>
                            <button onClick={copyExample} className="text-primary-600 text-xs font-bold hover:underline flex items-center gap-1 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors">
                                <Copy size={12} /> Copiar Modelo Novo
                            </button>
                        </div>
                        
                        <div className="bg-slate-50 border border-slate-200 rounded-xl mb-4 overflow-hidden relative group">
                             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none bg-black/50 text-white text-[10px] px-2 py-1 rounded">
                                Cole seu JSON aqui
                             </div>
                            <textarea 
                                value={jsonInput}
                                onChange={(e) => setJsonInput(e.target.value)}
                                placeholder={exampleFormat}
                                className="w-full h-96 p-4 text-xs font-mono bg-transparent focus:outline-none resize-none text-slate-700 leading-relaxed custom-scrollbar"
                                spellCheck={false}
                            ></textarea>
                        </div>
                        
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-6 flex gap-3">
                            <Info className="text-blue-600 shrink-0" size={20} />
                            <div className="text-xs text-blue-800 leading-relaxed space-y-1">
                                <p><strong>Sobre o Link Externo:</strong> Este campo é <strong>opcional</strong>. Use-o apenas se quiser direcionar para a página <em>exata</em> do dia (Deep Link).</p>
                                <p>Se deixado em branco, o sistema usará automaticamente o link geral da CNBB.</p>
                            </div>
                        </div>

                        <button 
                            onClick={handleImport}
                            disabled={!jsonInput.trim() || isProcessing}
                            className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-lg active:scale-95 flex items-center justify-center gap-2 uppercase tracking-widest text-xs"
                        >
                            {isProcessing ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
                            {isProcessing ? `Processando ${progress.current}/${progress.total}...` : 'Iniciar Importação'}
                        </button>
                    </div>
                </div>

                {/* Logs Area */}
                <div className="bg-slate-900 rounded-3xl shadow-xl border border-slate-800 overflow-hidden flex flex-col h-[650px]">
                    <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
                        <h2 className="font-bold text-slate-400 text-xs uppercase tracking-widest flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            Console de Processamento
                        </h2>
                        {isProcessing && <Loader2 size={16} className="animate-spin text-primary-500"/>}
                    </div>
                    <div className="flex-grow overflow-y-auto p-6 font-mono text-xs space-y-2 custom-scrollbar bg-slate-900">
                        {logs.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-50">
                                <FileJson size={48} className="mb-4"/>
                                <p>Aguardando dados...</p>
                            </div>
                        ) : (
                            logs.map((log, idx) => (
                                <div key={idx} className={`py-1 border-b border-slate-800/50 ${log.includes('❌') || log.includes('💥') ? 'text-red-400' : log.includes('✅') ? 'text-green-400' : 'text-slate-300'}`}>
                                    <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
                                    {log}
                                </div>
                            ))
                        )}
                        <div id="log-end"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BulkImportLiturgia;
