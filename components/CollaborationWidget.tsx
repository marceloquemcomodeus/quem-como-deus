
import React, { useState } from 'react';
import { Flag, Send, Loader2, X, Clock, AlertCircle } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

interface CollaborationWidgetProps {
    entityId: string;
    entityName: string;
    entityType: 'parish' | 'community' | 'diocese' | 'archdiocese' | 'ecclesial';
    updatedAt?: string;
    darkBackground?: boolean;
}

const CollaborationWidget: React.FC<CollaborationWidgetProps> = ({ entityId, entityName, entityType, updatedAt, darkBackground = false }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    
    const [form, setForm] = useState({
        description: '',
        name: '',
        email: '',
        whatsapp: ''
    });

    const formattedDate = updatedAt 
        ? new Date(updatedAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
        : 'Data desconhecida';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const { error } = await supabase.from('change_reports').insert({
                entity_id: entityId,
                entity_name: entityName,
                entity_type: entityType,
                description: form.description,
                reporter_name: form.name,
                reporter_email: form.email,
                reporter_whatsapp: form.whatsapp,
                status: 'pending'
            });

            if (error) throw error;
            setSubmitted(true);
        } catch (error) {
            console.error(error);
            alert('Erro ao enviar sugestão. Tente novamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSubmitted(false);
        setForm({ description: '', name: '', email: '', whatsapp: '' });
    }

    const textColor = darkBackground ? 'text-white/80' : 'text-slate-500';
    const linkColor = darkBackground ? 'text-gold-400 hover:text-white' : 'text-primary-600 hover:text-primary-800';

    return (
        <>
            {/* Widget Display */}
            <div className={`flex items-center gap-4 text-xs font-medium mt-4 ${textColor}`}>
                <div className="flex items-center gap-1.5" title="Data da última revisão destes dados">
                    <Clock size={14} className="opacity-70" />
                    <span>Atualizado em {formattedDate}</span>
                </div>
                <span className="opacity-30">|</span>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className={`flex items-center gap-1.5 transition-colors underline decoration-dotted underline-offset-4 ${linkColor}`}
                >
                    <Flag size={14} />
                    Sugerir Correção
                </button>
            </div>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-down border border-slate-200">
                        <div className="bg-primary-900 p-6 flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                                    <Flag className="text-gold-500" /> Colaborar com a Obra
                                </h3>
                                <p className="text-primary-200 text-sm mt-1">Ajude-nos a manter as informações de <strong>{entityName}</strong> corretas.</p>
                            </div>
                            <button onClick={closeModal} className="text-white/50 hover:text-white transition-colors"><X size={24} /></button>
                        </div>

                        {submitted ? (
                            <div className="p-10 text-center">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Send size={32} />
                                </div>
                                <h4 className="text-2xl font-bold text-slate-800">Obrigado!</h4>
                                <p className="text-slate-500 mt-2">Sua sugestão foi enviada para nossa curadoria. Deus lhe pague pela ajuda.</p>
                                <button onClick={closeModal} className="mt-6 bg-slate-100 text-slate-700 font-bold py-3 px-8 rounded-xl hover:bg-slate-200 transition-colors">Fechar</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3 text-amber-800 text-xs leading-relaxed">
                                    <AlertCircle size={20} className="shrink-0" />
                                    <p>Seus dados pessoais servem apenas para tirarmos dúvidas sobre a alteração, se necessário. Não serão divulgados.</p>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">O que está incorreto ou mudou?</label>
                                    <textarea 
                                        required
                                        value={form.description}
                                        onChange={e => setForm({...form, description: e.target.value})}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none h-24 resize-none"
                                        placeholder="Ex: A missa de domingo mudou para as 19h..."
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Seu Nome</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={form.name}
                                            onChange={e => setForm({...form, name: e.target.value})}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Seu WhatsApp</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={form.whatsapp}
                                            onChange={e => setForm({...form, whatsapp: e.target.value})}
                                            placeholder="(00) 00000-0000"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Seu E-mail (Opcional)</label>
                                    <input 
                                        type="email" 
                                        value={form.email}
                                        onChange={e => setForm({...form, email: e.target.value})}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="w-full bg-primary-600 text-white font-bold py-4 rounded-xl hover:bg-primary-700 transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                                >
                                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                                    Enviar Correção
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default CollaborationWidget;
