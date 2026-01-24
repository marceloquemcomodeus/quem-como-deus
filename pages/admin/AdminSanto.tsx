
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { SaintProfile } from '../../types';
import { Save, Calendar, AlertCircle, CheckCircle, Loader2, Image as ImageIcon, Sparkles } from 'lucide-react';
import CalendarGridModal from '../../components/CalendarGridModal';
import { supabase } from '../../services/supabaseClient';

const emptySaintProfile: SaintProfile = {
    id: '',
    name: '',
    imageUrls: []
};

const formatDateForInput = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const AdminSanto: React.FC = () => {
    const { saintsOfTheDay, setSaintsOfTheDay } = useData();
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [formData, setFormData] = useState<SaintProfile>(emptySaintProfile);
    const [imageUrlsText, setImageUrlsText] = useState('');
    const [isExisting, setIsExisting] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const dateKey = formatDateForInput(selectedDate);
        const existing = saintsOfTheDay.find(s => s.date === dateKey);
        if (existing && existing.saints.length > 0) {
            setFormData(existing.saints[0]);
            setImageUrlsText(existing.saints[0].imageUrls.join('\n'));
            setIsExisting(true);
        } else {
            setFormData(emptySaintProfile);
            setImageUrlsText('');
            setIsExisting(false);
        }
    }, [selectedDate, saintsOfTheDay]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'imageUrlsText') {
            setImageUrlsText(value);
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSave = async () => {
        if (!formData.name) {
            alert('Nome do Santo é obrigatório.');
            return;
        }

        setIsSaving(true);
        const dateKey = formatDateForInput(selectedDate);
        const imageUrls = imageUrlsText.split('\n').filter(url => url.trim() !== '');
        
        try {
            const saintPayload: any = {
                name: formData.name,
                image_urls: imageUrls,
                bio: null, prayer: null, quote: null
            };

            if (formData.id && formData.id.length > 20) {
                saintPayload.id = formData.id;
            }

            const { data: profileData, error: profileErr } = await supabase
                .from('saint_profiles')
                .upsert(saintPayload, { onConflict: 'id' })
                .select()
                .single();

            if (profileErr) throw profileErr;
            const finalSaintId = profileData.id;

            const { data: dateData, error: dateErr } = await supabase
                .from('saints_of_the_day')
                .upsert({ date: dateKey }, { onConflict: 'date' })
                .select()
                .single();
            
            if (dateErr) throw dateErr;
            const finalDateId = dateData.id;

            await supabase.from('saints_of_the_day_joint').delete().eq('saints_of_the_day_id', finalDateId);
            
            const { error: jointErr } = await supabase
                .from('saints_of_the_day_joint')
                .insert({
                    saints_of_the_day_id: finalDateId,
                    saint_profiles_id: finalSaintId
                });

            if (jointErr) throw jointErr;

            const updatedSaint: SaintProfile = { 
                ...formData, 
                id: finalSaintId, 
                imageUrls: imageUrls.length > 0 ? imageUrls : ['https://picsum.photos/800/600?random=saint']
            };

            setSaintsOfTheDay(prev => {
                const filtered = prev.filter(s => s.date !== dateKey);
                const newList = [{ date: dateKey, saints: [updatedSaint] }, ...filtered];
                return newList.sort((a, b) => b.date.localeCompare(a.date));
            });

            setFormData(updatedSaint);
            setIsExisting(true);
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);

        } catch (err: any) {
            alert(`Falha no salvamento: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };
    
    const inputClass = "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all font-bold text-slate-800 outline-none shadow-sm";
    const textareaClass = "w-full px-4 py-4 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-serif leading-relaxed custom-scrollbar whitespace-pre-wrap min-h-[100px]";
    const labelClass = "block text-[10px] font-black text-slate-400 uppercase mb-2 ml-1 tracking-widest";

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
            />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestão Hagiográfica</h1>
                    <p className="text-slate-500 mt-1">Identifique o Santo do Dia para exibição no portal.</p>
                </div>
                <button onClick={() => setIsCalendarOpen(true)} className="flex items-center gap-3 bg-white border border-slate-200 px-6 py-3 rounded-2xl shadow-sm hover:shadow-md transition-all active:scale-95 group">
                    <Calendar size={20} className="text-primary-600 group-hover:scale-110 transition-transform" />
                    <div className="text-left">
                        <p className="text-[10px] font-black text-slate-400 uppercase leading-none">Data Selecionada</p>
                        <p className="text-sm font-bold text-slate-700">{selectedDate.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}</p>
                    </div>
                    {isExisting ? <CheckCircle size={20} className="text-green-500 ml-2" /> : <AlertCircle size={20} className="text-amber-500 ml-2" />}
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-8">
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <div className="bg-primary-50 p-2 rounded-xl text-primary-600"><Sparkles size={18}/></div>
                             <h2 className="text-xl font-bold text-slate-800">Dados do Santo</h2>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className={labelClass}>Título ou Nome do Santo*</label>
                                <input name="name" value={formData.name} onChange={handleInputChange} type="text" placeholder="Ex: Santa Teresinha" className={inputClass} />
                            </div>
                            
                            <div>
                                <label className={labelClass}>URL da Imagem</label>
                                <div className="relative">
                                    <ImageIcon className="absolute right-4 top-4 text-slate-300 pointer-events-none" size={18} />
                                    <textarea name="imageUrlsText" value={imageUrlsText} onChange={handleInputChange} rows={2} placeholder="https://..." className={`${textareaClass} font-mono text-xs pr-12 min-h-[80px]`}></textarea>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div className="sticky top-24 space-y-6">
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving || showSuccess} 
                            className="w-full group flex items-center justify-center gap-4 bg-primary-600 text-white p-6 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 size={24} className="animate-spin" /> : showSuccess ? <CheckCircle size={24} /> : <Save size={24} />}
                            {isSaving ? 'Gravando...' : showSuccess ? 'Salvo!' : 'Salvar Dados'}
                        </button>

                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 text-center">
                            <p className="text-xs text-slate-500 font-medium">
                                O link "Ler Biografia" na página pública direcionará automaticamente para a página inicial de santos da Canção Nova.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSanto;
