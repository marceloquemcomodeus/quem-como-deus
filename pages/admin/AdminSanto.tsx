
import React, { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { SaintOfDay, SaintProfile } from '../../types';
import { Save, Calendar, Eye, AlertCircle, CheckCircle, Cross, Loader2, Image as ImageIcon, Quote, BookOpen, Sparkles, X } from 'lucide-react';
import CalendarGridModal from '../../components/CalendarGridModal';
import { supabase } from '../../services/supabaseClient';

const emptySaintProfile: SaintProfile = {
    id: '',
    name: '',
    imageUrls: [],
    bio: '',
    prayer: '',
    quote: ''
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
        if (!formData.name || !formData.bio) {
            alert('Nome e Biografia são campos obrigatórios.');
            return;
        }

        setIsSaving(true);
        const dateKey = formatDateForInput(selectedDate);
        const imageUrls = imageUrlsText.split('\n').filter(url => url.trim() !== '');
        
        try {
            // 1. Salvar ou Atualizar o Perfil do Santo (Retorna o UUID do Perfil)
            const saintPayload: any = {
                name: formData.name,
                image_urls: imageUrls,
                bio: formData.bio,
                prayer: formData.prayer,
                quote: formData.quote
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

            // 2. Garantir que a DATA existe na tabela de calendário (Retorna o UUID da Data)
            const { data: dateData, error: dateErr } = await supabase
                .from('saints_of_the_day')
                .upsert({ date: dateKey }, { onConflict: 'date' })
                .select()
                .single();
            
            if (dateErr) throw dateErr;
            const finalDateId = dateData.id;

            // 3. Vincular Perfil à Data (Tabela de Junção usa UUIDs)
            // Primeiro limpamos vínculos anteriores para este ID de data para evitar duplicados
            await supabase.from('saints_of_the_day_joint').delete().eq('saints_of_the_day_id', finalDateId);
            
            const { error: jointErr } = await supabase
                .from('saints_of_the_day_joint')
                .insert({
                    saints_of_the_day_id: finalDateId,
                    saint_profiles_id: finalSaintId
                });

            if (jointErr) throw jointErr;

            // 4. Sincronizar Estado Local (UI)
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
            console.error("Erro detalhado:", err);
            const msg = err.message || (typeof err === 'object' ? JSON.stringify(err, null, 2) : String(err));
            alert(`Falha no salvamento:\n${msg}`);
        } finally {
            setIsSaving(false);
        }
    };
    
    const inputClass = "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 transition-all font-bold text-slate-800 outline-none shadow-sm";
    const textareaClass = "w-full px-4 py-4 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all font-serif leading-relaxed custom-scrollbar whitespace-pre-wrap min-h-[150px]";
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
                    <p className="text-slate-500 mt-1">Configure o memorial e o testemunho dos santos para o calendário.</p>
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
                <div className="lg:col-span-7 space-y-8">
                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <div className="bg-primary-50 p-2 rounded-xl text-primary-600"><Sparkles size={18}/></div>
                             <h2 className="text-xl font-bold text-slate-800">Identificação</h2>
                        </div>
                        <div className="space-y-6">
                            <div>
                                <label className={labelClass}>Título ou Nome do Santo*</label>
                                <input name="name" value={formData.name} onChange={handleInputChange} type="text" placeholder="Ex: Santa Teresinha do Menino Jesus" className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}>Banco de Imagens (URLs, uma por linha)</label>
                                <div className="relative">
                                    <ImageIcon className="absolute right-4 top-4 text-slate-300 pointer-events-none" size={18} />
                                    <textarea name="imageUrlsText" value={imageUrlsText} onChange={handleInputChange} rows={3} placeholder="https://..." className={`${textareaClass} font-mono text-xs pr-12 min-h-[100px]`}></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <div className="bg-gold-50 p-2 rounded-xl text-gold-600"><BookOpen size={18}/></div>
                             <h2 className="text-xl font-bold text-slate-800">Trajetória e Mensagem</h2>
                        </div>
                        <div className="space-y-6">
                             <div>
                                <label className={labelClass}>Biografia Detalhada* (Parágrafos automáticos)</label>
                                <textarea name="bio" value={formData.bio} onChange={handleInputChange} rows={12} placeholder="Descreva a vida do santo..." className={textareaClass}></textarea>
                            </div>
                             <div>
                                <label className={labelClass}>Frase ou Jaculatória Principal</label>
                                <div className="relative">
                                    <Quote className="absolute right-4 top-4 text-slate-300 pointer-events-none" size={18} />
                                    <input name="quote" value={formData.quote} onChange={handleInputChange} type="text" placeholder="Ex: Tudo é graça!" className={`${inputClass} pr-12 font-serif italic`} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] shadow-xl border border-slate-200">
                        <div className="flex items-center gap-3 border-b border-slate-100 pb-6 mb-8">
                             <div className="bg-red-50 p-2 rounded-xl text-red-600"><Cross size={18}/></div>
                             <h2 className="text-xl font-bold text-slate-800">Espiritualidade e Oração</h2>
                        </div>
                        <textarea name="prayer" value={formData.prayer} onChange={handleInputChange} rows={8} placeholder="Oração oficial ou tradicional vinculada a este santo..." className={textareaClass}></textarea>
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="sticky top-24 space-y-6">
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving || showSuccess} 
                            className="w-full group flex items-center justify-center gap-4 bg-primary-600 text-white p-6 rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 size={24} className="animate-spin" /> : showSuccess ? <CheckCircle size={24} /> : <Save size={24} />}
                            {isSaving ? 'Gravando Alterações...' : showSuccess ? 'Publicado no Portal!' : 'Salvar e Sincronizar'}
                        </button>

                        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                                <div className="flex items-center gap-2"><Eye size={16} className="text-slate-400" /><h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Vista Mobile</h3></div>
                            </div>
                            <div className="relative bg-slate-100 h-[600px] overflow-y-auto custom-scrollbar">
                                <div className="relative h-56 bg-primary-900 overflow-hidden">
                                    {imageUrlsText.split('\n')[0] ? (
                                        <img src={imageUrlsText.split('\n')[0]} className="w-full h-full object-cover opacity-70" alt="Preview" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-primary-800 text-primary-700"><ImageIcon size={48} /></div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-primary-900 to-transparent"></div>
                                    <div className="absolute bottom-6 left-6 right-6 text-white">
                                        <h4 className="text-3xl font-serif font-bold leading-tight drop-shadow-md">{formData.name || 'Nome do Santo'}</h4>
                                    </div>
                                </div>
                                <div className="p-6 space-y-6">
                                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-sm text-slate-600 leading-relaxed font-serif whitespace-pre-wrap italic">
                                        {formData.bio || 'Rascunho da biografia...'}
                                    </div>
                                    {formData.prayer && (
                                        <div className="bg-primary-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden">
                                             <h5 className="font-serif font-bold text-gold-400 mb-4 flex items-center gap-2 text-sm uppercase tracking-widest"><Cross size={14}/> Oração do Dia</h5>
                                             <p className="text-sm opacity-90 leading-relaxed whitespace-pre-wrap italic">{formData.prayer}</p>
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

export default AdminSanto;
