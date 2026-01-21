
import React, { useState, useEffect, useMemo } from 'react';
import { PlusCircle, Edit, Trash2, X, Save, CheckCircle, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { UserProfile } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { adminApiService } from '../../services/adminApiService';

const emptyUser: Omit<UserProfile, 'id' | 'avatar' | 'badges' | 'checkins' | 'favorites'> = {
    name: '',
    email: '',
};

const ITEMS_PER_PAGE = 20;

const ManageUsers: React.FC = () => {
    const [userProfiles, setUserProfiles] = useState<UserProfile[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Partial<UserProfile>>(emptyUser);
    const [isSaving, setIsSaving] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [actionId, setActionId] = useState<string | null>(null);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            const { data, error } = await supabase.from('profiles').select('*');
            if (error) {
                alert('Erro ao carregar usuários: ' + error.message);
                setUserProfiles([]);
            } else {
                setUserProfiles(data || []);
            }
            setLoading(false);
        };
        fetchUsers();
    }, []);

    const totalPages = Math.ceil(userProfiles.length / ITEMS_PER_PAGE);
    const paginatedUsers = useMemo(() => {
        const start = (currentPage - 1) * ITEMS_PER_PAGE;
        return userProfiles.slice(start, start + ITEMS_PER_PAGE);
    }, [userProfiles, currentPage]);

    const handleEdit = (user: UserProfile) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };
    
    const handleCancel = () => {
        setIsFormOpen(false);
        setEditingUser(emptyUser);
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Tem certeza que deseja excluir este usuário permanentemente?')) {
            setActionId(id);
            try {
                // EXCLUSÃO VIA SERVIDOR (BYPASS RLS)
                await adminApiService.delete('profiles', id);
                
                setUserProfiles(prev => prev.filter(u => u.id !== id));
            } catch (err: any) {
                alert(`Erro ao excluir: ${err.message}`);
            } finally {
                setActionId(null);
            }
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        
        try {
            if (editingUser.id) {
                const { id, ...updateData } = editingUser;
                const { data, error } = await supabase.from('profiles').update(updateData).eq('id', id).select().single();
                if (error) throw error;
                setUserProfiles(prev => prev.map(u => u.id === id ? data : u));
            } else {
                alert("Use o sistema de Auth para criar novos usuários.");
                throw new Error("Ação não permitida.");
            }
            setShowSuccess(true);
            setTimeout(() => {
                setShowSuccess(false);
                setIsFormOpen(false);
                setEditingUser(emptyUser);
            }, 1500);
        } catch (error: any) {
             alert(`Erro ao salvar: ${error.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditingUser(prev => ({ ...prev, [name]: value }));
    };

    const inputStyle = "w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm focus:ring-primary-500 focus:border-primary-500 transition-colors";
    const labelStyle = "block text-sm font-medium text-slate-700 mb-1";

    if (loading) {
        return <div className="flex justify-center items-center py-20"><Loader2 className="animate-spin text-primary-600" size={32} /> <span className="ml-3 text-slate-500 font-medium">Carregando usuários...</span></div>;
    }

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Gerenciar Usuários</h1>
                    <p className="text-sm text-slate-500 mt-1">Visualize e edite perfis de peregrinos.</p>
                </div>
            </div>

            {isFormOpen && (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-6 animate-fade-in-down">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-slate-700">Editando Usuário</h2>
                        <button onClick={handleCancel} className="p-1 rounded-full hover:bg-slate-100"><X size={20} className="text-slate-500" /></button>
                    </div>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className={labelStyle}>Nome</label>
                            <input name="name" value={editingUser.name || ''} onChange={handleInputChange} type="text" className={inputStyle} required />
                        </div>
                        <div>
                            <label className={labelStyle}>E-mail</label>
                            <input name="email" value={editingUser.email || ''} onChange={handleInputChange} type="email" className={inputStyle} required />
                        </div>
                        <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-slate-200">
                             <button type="button" onClick={handleCancel} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200">Cancelar</button>
                             <button type="submit" disabled={isSaving || showSuccess} className="w-32 flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:bg-primary-400">
                                {isSaving ? <Loader2 size={16} className="animate-spin" /> : showSuccess ? <CheckCircle size={16} /> : <Save size={16} />}
                                Salvar
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-600">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">Usuário</th>
                                <th className="px-6 py-3 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedUsers.map((user) => (
                                <tr key={user.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        <div className="flex items-center gap-3">
                                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                            <span>{user.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(user)} className="p-2 text-slate-500 hover:text-primary-600" title="Editar"><Edit size={16} /></button>
                                            <button 
                                                disabled={actionId === user.id} 
                                                onClick={() => handleDelete(user.id)} 
                                                className="p-2 text-slate-500 hover:text-red-600" 
                                                title="Excluir"
                                            >
                                                {actionId === user.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ManageUsers;
