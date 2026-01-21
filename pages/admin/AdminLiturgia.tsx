
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { DailyLiturgy, LiturgicalColor } from '../../types';
import { Save, Calendar, Eye, AlertCircle, CheckCircle, Loader2, BookOpen, ScrollText, Heart, Sparkles, X, ChevronDown } from 'lucide-react';
import CalendarGridModal from '../../components/CalendarGridModal';
import { supabase } from '../../services/supabaseClient';

const emptyLiturgy: Omit<DailyLiturgy, 'date'> = {
    season: 'Tempo Comum',
    liturgical_color: 'Verde',
    first_reading: { reference: '', text: '' },
    psalm: { reference: '', response: '', text: '' },
    second_reading: null,
    gospel: { acclamation: '', reference: '', text: '' },
    reflection: ''
};

const formatDateForInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const AdminLiturgia: React.FC = () => {
    const { dailyLiturgies, setDailyLiturgies } = useData();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [formData, setFormData] = useState<Omit<DailyLiturgy, 'date'>>(emptyLiturgy);
    const [isExisting, setIsExisting] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const dateKey = formatDateForInput(selectedDate);
        const existing = dailyLiturgies.find(l => l.date === dateKey);
        if (existing) {
            setFormData({ ...existing, second_reading: existing.second_reading || null });
            setIsExisting(true);
        } else {
            setFormData(emptyLiturgy);
            setIsExisting(false);
        }
    }, [selectedDate, dailyLiturgies]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const keys = name.split('.');

        if (keys.length === 2) {
            const [parentKey, childKey] = keys as [keyof typeof formData, string];
            setFormData(prev => {
                const parentObject = prev[parentKey];
                const newParentValue = (typeof parentObject === 'object' && parentObject !== null)
                    ? { ...parentObject, [childKey]: value }
                    : { reference: '', text: '', [childKey]: value };
                
                return { ...prev, [parentKey]: newParentValue };
            });
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSave = async () => {
        if (!formData.first_reading.text || !formData.gospel.text) {
            alert("Por favor, preencha pelo menos a 1ª Leitura e o Evangelho para publicar.");
            return;
        }

        setIsSaving(true);
        const dateKey = formatDateForInput(selectedDate);
        const newLiturgy: DailyLiturgy = { 
            date: dateKey, 
            ...formData,
            second_reading: formData.second_reading?.text ? formData.second_reading : null
        };
        
        try {
            const { data, error } = await supabase
                .from('daily_liturgies')
                .upsert(newLiturgy, { onConflict: 'date' })
                .select()
                .single();

            if (error) throw error;

            setDailyLiturgies(prev => {
                const filtered = prev.filter(l => l.date !== dateKey);
                const newList = [data, ...filtered];
                return newList.sort((a, b) => b.date.localeCompare(a.date));
            });
            
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
            setIsExisting(true);
        } catch (err: any) {
            console.error("Erro ao salvar liturgia:", err);
            const msg = err.message || (typeof err === 'object' ? JSON.stringify(err) : String(err));
            alert(`Falha no salvamento: ${msg}`);
        } finally {
            setIsSaving(false);
        }
    };

    const liturgicalColors: LiturgicalColor[] = ['Verde', 'Branco', 'Roxo', 'Vermelho', 'Rosa', 'Preto'];
    const liturgicalSeasons = [
        'Tempo Comum',
        'Advento',
        'Natal',
        'Quaresma',
        'Tríduo Pascal',
        'Páscoa',
        'Solenidade',
        'Festa',
        'Memória'
    ];

    const inputClass = "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium shadow-sm";
    const textareaClass = `${inputClass} font-serif leading-relaxed custom-scrollbar whitespace-pre-wrap min-h-[180px]`;
    const labelClass = "block text-[11px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest";

    return (
        <div className="animate-fade-in pb-20">
            <CalendarGridModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                selectedDate={selectedDate}
                onDateSelect={(date) => {
                    setSelectedDate(date);
                    setIsCalendarOpen(false);
                }}
                liturgyData={dailyLiturgies}
            />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Curadoria de Liturgia</h1>
                    <p className="text-slate-500 mt-1">Configuração de leituras, salmos e evangelhos diários.</p>
                </div>
                <button onClick={() => setIsCalendarOpen(true)} className="flex items-center gap-3 bg-white border border-slate-200 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 group">
                    <Calendar size={20} className="text-primary-600 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                        <p className="text-[10px] font-black text-slate-400 uppercase leading-none">Data Litúrgica</p>
                        <p className="text-sm font-bold text-slate-700">{selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    </div>
                    {isExisting ? <CheckCircle size={20} className="text-green-500 ml-2" /> : <AlertCircle size={20} className="text-amber-500 ml-2" />}
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7 space-y-8">
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <Sparkles className="text-gold-500" />
                             <h2 className="text-xl font-bold text-slate-800">Calendário e Cor</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative">
                                <label className={labelClass}>Tempo / Celebração (Digite ou Selecione)</label>
                                <input 
                                    name="season" 
                                    value={formData.season} 
                                    onChange={handleInputChange} 
                                    type="text" 
                                    className={`${inputClass} pr-10`} 
                                    placeholder="Ex: 2ª Semana do Tempo Comum" 
                                    list="seasons-list"
                                />
                                <datalist id="seasons-list">
                                    {liturgicalSeasons.map(s => <option key={s} value={s} />)}
                                </datalist>
                                <ChevronDown className="absolute right-4 top-[38px] text-slate-400 pointer-events-none" size={16} />
                            </div>
                            <div>
                                <label className={labelClass}>Cor da Paramentação</label>
                                <select name="liturgical_color" value={formData.liturgical_color} onChange={handleInputChange} className={inputClass}>
                                    {liturgicalColors.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {[
                            { label: "1ª Leitura", key: "first_reading", icon: <ScrollText size={18}/> },
                            { label: "Salmo Responsorial", key: "psalm", icon: <Heart size={18}/> },
                            { label: "2ª Leitura (Domingos/Solenidades)", key: "second_reading", icon: <ScrollText size={18}/> },
                            { label: "Santo Evangelho", key: "gospel", icon: <Sparkles size={18}/> }
                        ].map((section) => (
                            <div key={section.key} className="bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="bg-primary-50 p-2 rounded-xl text-primary-600">{section.icon}</div>
                                    <h3 className="font-bold text-slate-800">{section.label}</h3>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className={labelClass}>Referência Bíblica</label>
                                        <input name={`${section.key}.reference`} value={(formData[section.key as keyof typeof formData] as any)?.reference || ''} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Jo 3, 1-10" />
                                    </div>
                                    {section.key === 'psalm' && (
                                         <div>
                                            <label className={labelClass}>Resposta do Salmo</label>
                                            <input name="psalm.response" value={formData.psalm.response} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: O Senhor é o meu pastor..." />
                                        </div>
                                    )}
                                    {section.key === 'gospel' && (
                                         <div>
                                            <label className={labelClass}>Aclamação (Aleluia)</label>
                                            <input name="gospel.acclamation" value={formData.gospel.acclamation} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Aleluia! A vossa Palavra..." />
                                        </div>
                                    )}
                                    <div>
                                        <label className={labelClass}>Texto Integral</label>
                                        <textarea name={`${section.key}.text`} value={(formData[section.key as keyof typeof formData] as any)?.text || ''} onChange={handleInputChange} rows={8} className={textareaClass} placeholder="Cole aqui o texto sagrado..."></textarea>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-200">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-gold-50 p-2 rounded-xl text-gold-600"><BookOpen size={18}/></div>
                                <h3 className="font-bold text-slate-800">Homilia / Reflexão</h3>
                            </div>
                            <textarea name="reflection" value={formData.reflection} onChange={handleInputChange} rows={10} className={textareaClass} placeholder="Pequena meditação espiritual sobre os textos de hoje..."></textarea>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="sticky top-24 space-y-6">
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving || showSuccess} 
                            className="w-full group flex items-center justify-center gap-4 bg-primary-600 text-white p-5 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 size={22} className="animate-spin" /> : showSuccess ? <CheckCircle size={22} /> : <Save size={22} />}
                            {isSaving ? 'Salvando Liturgia...' : showSuccess ? 'Publicado!' : 'Sincronizar no Portal'}
                        </button>

                        <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10">
                            <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
                                <div className="flex items-center gap-2"><Eye size={16} className="text-slate-400" /><h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Vista do Fiel</h3></div>
                            </div>
                            <div className="p-8 h-[600px] overflow-y-auto custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-fixed">
                                <div className="space-y-10">
                                    <div className="text-center mb-6">
                                        <span className="text-[10px] font-black uppercase bg-white/10 text-white px-3 py-1 rounded-full">{formData.liturgical_color}</span>
                                        <h4 className="text-white font-serif text-lg mt-2">{formData.season}</h4>
                                    </div>
                                    {['first_reading', 'psalm', 'gospel'].map(k => {
                                        const data = formData[k as keyof typeof formData] as any;
                                        if (!data?.text) return null;
                                        return (
                                            <div key={k} className="text-white font-serif">
                                                <p className="text-[10px] font-black uppercase text-gold-500 tracking-widest mb-1">{k.replace('_', ' ')}</p>
                                                <h4 className="text-lg font-bold border-b border-white/10 pb-2 mb-4">{data.reference}</h4>
                                                <p className="text-sm leading-relaxed opacity-80 whitespace-pre-wrap">{data.text}</p>
                                            </div>
                                        )
                                    })}
                                    {formData.reflection && (
                                        <div className="pt-6 border-t border-white/10 italic text-gold-200 font-serif">
                                            <p className="text-[10px] not-italic font-black uppercase text-slate-400 mb-4">Meditação</p>
                                            <p className="whitespace-pre-wrap leading-relaxed text-sm">{formData.reflection}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default AdminLiturgia;
