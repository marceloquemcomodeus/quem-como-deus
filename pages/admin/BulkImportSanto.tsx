
import React, { useState } from 'react';
import { Save, Upload, Loader2, FileJson, Copy, Info, Sparkles } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';

const BulkImportSanto: React.FC = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [logs, setLogs] = useState<string[]>([]);
    const [progress, setProgress] = useState({ current: 0, total: 0 });

    const exampleFormat = `[
  {
    "date": "2025-01-24",
    "name": "São Francisco de Sales",
    "bio": "Bispo e Doutor da Igreja, patrono dos escritores e jornalistas. Destacou-se pela doçura e pela direção espiritual.",
    "quote": "A medida do amor é amar sem medida.",
    "image_urls": [
      "https://santo.cancaonova.com/wp-content/uploads/2019/01/sao-francisco-de-sales.jpg"
    ],
    "external_link": "https://santo.cancaonova.com/santo/sao-francisco-de-sales-doutor-da-igreja/"
  },
  {
    "date": "2025-01-25",
    "name": "Conversão de São Paulo",
    "bio": "Celebramos a conversão do Apóstolo dos Gentios, que de perseguidor tornou-se o maior evangelizador.",
    "image_urls": [],
    "external_link": ""
  }
]`;

    const copyExample = () => {
        navigator.clipboard.writeText(exampleFormat);
        alert("Modelo JSON copiado!");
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

                if (!item.date || !item.name) {
                    newLogs.push(`❌ Item ${index}: Ignorado (Data ou Nome ausentes).`);
                    setLogs([...newLogs]);
                    continue;
                }

                try {
                    // 1. Garantir que a DATA existe na tabela mestre
                    const { data: dateData, error: dateError } = await supabase
                        .from('saints_of_the_day')
                        .upsert({ date: item.date }, { onConflict: 'date' })
                        .select('id')
                        .single();

                    if (dateError) throw new Error(`Erro na data: ${dateError.message}`);

                    // 2. Criar o PERFIL do Santo
                    // Nota: Criamos um novo perfil para garantir atualização dos dados. 
                    // Em um sistema mais complexo, poderíamos tentar buscar por nome antes.
                    const { data: profileData, error: profileError } = await supabase
                        .from('saint_profiles')
                        .insert({
                            name: item.name,
                            bio: item.bio || '',
                            quote: item.quote || '',
                            image_urls: item.image_urls || [],
                            external_link: item.external_link || ''
                        })
                        .select('id')
                        .single();

                    if (profileError) throw new Error(`Erro no perfil: ${profileError.message}`);

                    // 3. Limpar vínculos anteriores desta data (Para evitar duplicidade visual no dia)
                    // Removemos apenas se for o primeiro item processado para esta data neste lote, 
                    // mas para simplificar o bulk, assumimos que o JSON é a verdade absoluta do dia.
                    // A estratégia aqui será: Deletar vínculos existentes para esta data antes de adicionar o novo.
                    await supabase
                        .from('saints_of_the_day_joint')
                        .delete()
                        .eq('saints_of_the_day_id', dateData.id);

                    // 4. Criar o VÍNCULO (Joint)
                    const { error: jointError } = await supabase
                        .from('saints_of_the_day_joint')
                        .insert({
                            saints_of_the_day_id: dateData.id,
                            saint_profiles_id: profileData.id
                        });

                    if (jointError) throw new Error(`Erro ao vincular: ${jointError.message}`);

                    newLogs.push(`✅ ${item.date}: ${item.name} importado com sucesso.`);

                } catch (err: any) {
                    newLogs.push(`❌ ${item.date}: Falha - ${err.message}`);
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
                    <Sparkles size={32} className="text-gold-500" />
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Importação de Santos</h1>
                </div>
                <p className="text-slate-500">Cadastre santos, beatos e festas litúrgicas em lote.</p>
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
                                <Copy size={12} /> Copiar Modelo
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
                                <p><strong>Atenção:</strong> Ao importar um santo para uma data específica, o sistema <strong>substituirá</strong> qualquer santo previamente cadastrado para aquele dia.</p>
                                <p>O campo <code>external_link</code> é opcional. Se omitido, o botão "Ler Biografia" usará o link padrão da Canção Nova.</p>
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
                            <div className="w-2 h-2 rounded-full bg-gold-500 animate-pulse"></div>
                            Console de Processamento
                        </h2>
                        {isProcessing && <Loader2 size={16} className="animate-spin text-gold-500"/>}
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

export default BulkImportSanto;
