
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { DailyLiturgy, LiturgicalColor } from '../../types';
import { Save, Calendar, CheckCircle, AlertCircle, Loader2, Sparkles, BookOpen, ExternalLink, Link as LinkIcon, Info } from 'lucide-react';
import CalendarGridModal from '../../components/CalendarGridModal';
import { supabase } from '../../services/supabaseClient';

const emptyLiturgy: Omit<DailyLiturgy, 'date'> = {
    season: 'Tempo Comum',
    liturgical_color: 'Verde',
    first_reading: { reference: '' },
    psalm: { reference: '' },
    second_reading: null,
    gospel: { reference: '' },
    external_link: ''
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
            setFormData({ 
                ...existing, 
                second_reading: existing.second_reading || null,
                external_link: existing.external_link || '' 
            });
            setIsExisting(true);
        } else {
            setFormData(emptyLiturgy);
            setIsExisting(false);
        }
    }, [selectedDate, dailyLiturgies]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const keys = name.split('.');

        if (keys.length === 2) {
            const [parentKey, childKey] = keys as [keyof typeof formData, string];
            setFormData(prev => {
                const parentObject = prev[parentKey];
                const newParentValue = (typeof parentObject === 'object' && parentObject !== null)
                    ? { ...parentObject, [childKey]: value }
                    : { reference: value }; // Default para reference
                
                return { ...prev, [parentKey]: newParentValue };
            });
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSave = async () => {
        if (!formData.first_reading.reference || !formData.gospel.reference) {
            alert("Preencha as referências bíblicas da 1ª Leitura e do Evangelho.");
            return;
        }

        setIsSaving(true);
        const dateKey = formatDateForInput(selectedDate);
        
        const newLiturgy: DailyLiturgy = { 
            date: dateKey, 
            ...formData,
            second_reading: formData.second_reading?.reference ? formData.second_reading : null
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
            alert(`Falha no salvamento: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const liturgicalColors: LiturgicalColor[] = ['Verde', 'Branco', 'Roxo', 'Vermelho', 'Rosa', 'Preto'];
    const liturgicalSeasons = [
        'Tempo Comum', 'Tempo do Advento', 'Tempo do Natal', 'Tempo da Quaresma', 'Tríduo Pascal', 'Tempo da Páscoa'
    ];

    const inputClass = "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-medium shadow-sm";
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
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Liturgia Diária (Referências)</h1>
                    <p className="text-slate-500 mt-1">Gestão de referências bíblicas e links oficiais.</p>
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
                <div className="lg:col-span-8 space-y-8">
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <Sparkles className="text-gold-500" />
                             <h2 className="text-xl font-bold text-slate-800">Dados do Dia</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="relative">
                                <label className={labelClass}>Tempo Litúrgico</label>
                                <select name="season" value={formData.season} onChange={handleInputChange} className={inputClass}>
                                    {liturgicalSeasons.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className={labelClass}>Cor Litúrgica</label>
                                <select name="liturgical_color" value={formData.liturgical_color} onChange={handleInputChange} className={inputClass}>
                                    {liturgicalColors.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <BookOpen className="text-primary-600" />
                             <h2 className="text-xl font-bold text-slate-800">Referências das Leituras</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className={labelClass}>1ª Leitura (Ref)</label>
                                <input name="first_reading.reference" value={formData.first_reading.reference} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Is 52, 7-10" />
                            </div>
                            <div>
                                <label className={labelClass}>Salmo Responsorial (Ref)</label>
                                <input name="psalm.reference" value={formData.psalm.reference} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Sl 97" />
                            </div>
                            <div>
                                <label className={labelClass}>2ª Leitura (Ref - Opcional)</label>
                                <input name="second_reading.reference" value={formData.second_reading?.reference || ''} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Hb 1, 1-6" />
                            </div>
                            <div>
                                <label className={labelClass}>Evangelho (Ref)</label>
                                <input name="gospel.reference" value={formData.gospel.reference} onChange={handleInputChange} type="text" className={inputClass} placeholder="Ex: Jo 1, 1-18" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-primary-50 p-8 rounded-3xl border border-primary-100">
                        <div className="flex items-center gap-3 mb-6">
                             <ExternalLink className="text-primary-700" />
                             <h2 className="text-lg font-bold text-primary-900">Fonte Oficial (Direitos Autorais)</h2>
                        </div>
                        <div>
                            <label className={labelClass}>Link para Texto na Íntegra (CNBB)</label>
                            <div className="relative">
                                <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input name="external_link" value={formData.external_link} onChange={handleInputChange} type="text" className={`${inputClass} pl-12`} placeholder="https://www.cnbb.org.br/liturgia-diaria/..." />
                            </div>
                            <p className="text-xs text-primary-700 mt-2 flex items-center gap-1">
                                <Info size={12}/> O portal exibirá apenas as referências e direcionará o usuário para este link.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div className="sticky top-24 space-y-6">
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving || showSuccess} 
                            className="w-full group flex items-center justify-center gap-4 bg-primary-600 text-white p-5 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 size={22} className="animate-spin" /> : showSuccess ? <CheckCircle size={22} /> : <Save size={22} />}
                            {isSaving ? 'Salvando...' : showSuccess ? 'Publicado!' : 'Salvar Referências'}
                        </button>
                        
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 text-center">
                            <p className="text-xs text-slate-500 font-medium">
                                Este novo formato reduz o armazenamento de textos e garante conformidade com direitos autorais da CNBB.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default AdminLiturgia;
