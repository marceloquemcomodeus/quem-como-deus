import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, User, Bell, Shield, Save, LogOut, Trash2 } from 'lucide-react';
import { UserProfile } from '../types';

const USER_MOCK: UserProfile = {
  // FIX: Added mock user ID to satisfy UserProfile type requirements.
  id: 'mock-user-id-12345',
  name: 'Peregrino Digital',
  email: 'peregrino@quemcomodeus.com',
  avatar: 'https://picsum.photos/200/200?random=100',
  badges: [],
  checkins: 12,
  favorites: [],
};


// A custom toggle switch component
const ToggleSwitch: React.FC<{ label: string; enabled: boolean; onToggle: () => void; description?: string; }> = ({ label, enabled, onToggle, description }) => (
    <label className="flex items-center justify-between cursor-pointer">
        <div>
            <span className="font-medium text-slate-800">{label}</span>
            {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
        <div className="relative">
            <input type="checkbox" checked={enabled} onChange={onToggle} className="sr-only peer" />
            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-focus:ring-2 peer-focus:ring-primary-300 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
        </div>
    </label>
);

const SettingsCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; }> = ({ title, icon, children }) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-3">
                <div className="bg-primary-50 text-primary-600 p-2 rounded-lg">{icon}</div>
                {title}
            </h2>
        </div>
        <div className="p-6">
            {children}
        </div>
    </div>
);

const SettingsPage: React.FC = () => {
  const [profile, setProfile] = useState({
    name: USER_MOCK.name,
    email: USER_MOCK.email,
  });

  const [notifications, setNotifications] = useState({
    eventFavorites: true,
    newContent: false,
    newsletter: true,
    saintOfDay: true,
  });

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };
  
  const handleNotificationToggle = (key: keyof typeof notifications) => {
      setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const inputStyle = "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:ring-primary-500 focus:border-primary-500";
  const labelStyle = "block text-sm font-medium text-slate-600 mb-1";

  return (
    <div className="bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link to="/passaporte" className="text-sm text-primary-600 hover:text-primary-800 flex items-center gap-1 mb-2">
            <ChevronLeft className="w-4 h-4" /> Voltar para o Passaporte
          </Link>
          <h1 className="text-3xl font-serif font-bold text-slate-900">Configurações da Conta</h1>
        </div>

        <div className="space-y-8">
          {/* Perfil Público */}
          <SettingsCard title="Perfil Público" icon={<User size={20} />}>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative">
                <img src={USER_MOCK.avatar} alt="Avatar" className="w-24 h-24 rounded-full object-cover" />
                <button className="absolute bottom-0 right-0 bg-white text-slate-600 text-xs font-semibold px-2 py-1 rounded-full border border-slate-200 shadow-sm hover:bg-slate-50">
                  Alterar
                </button>
              </div>
              <div className="flex-grow w-full space-y-4">
                <div>
                  <label htmlFor="name" className={labelStyle}>Nome</label>
                  <input type="text" id="name" name="name" value={profile.name} onChange={handleProfileChange} className={inputStyle} />
                </div>
                 <div>
                  <label htmlFor="email" className={labelStyle}>E-mail</label>
                  <input type="email" id="email" name="email" value={profile.email} onChange={handleProfileChange} className={inputStyle} />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end pt-5 border-t border-slate-100">
                <button className="flex items-center gap-2 bg-primary-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors">
                    <Save size={16} /> Salvar Alterações
                </button>
            </div>
          </SettingsCard>
          
          {/* Notificações */}
          <SettingsCard title="Notificações" icon={<Bell size={20} />}>
            <div className="space-y-4 divide-y divide-slate-100">
              <ToggleSwitch label="Eventos em Paróquias Favoritas" enabled={notifications.eventFavorites} onToggle={() => handleNotificationToggle('eventFavorites')} description="Receba alertas sobre novos eventos nos locais que você marcou como favoritos." />
              <div className="pt-4"><ToggleSwitch label="Newsletter Semanal" enabled={notifications.newsletter} onToggle={() => handleNotificationToggle('newsletter')} description="Um resumo com os principais conteúdos e eventos da semana." /></div>
              <div className="pt-4"><ToggleSwitch label="Santo do Dia" enabled={notifications.saintOfDay} onToggle={() => handleNotificationToggle('saintOfDay')} description="Uma notificação diária com o santo do dia." /></div>
              <div className="pt-4"><ToggleSwitch label="Novos Artigos e Formações" enabled={notifications.newContent} onToggle={() => handleNotificationToggle('newContent')} description="Seja avisado quando novos conteúdos forem publicados no portal." /></div>
            </div>
          </SettingsCard>

          {/* Segurança e Privacidade */}
          <SettingsCard title="Segurança e Privacidade" icon={<Shield size={20} />}>
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-center p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-800">Senha</h4>
                  <p className="text-sm text-slate-500">Alterada há mais de um ano.</p>
                </div>
                <button className="border border-slate-300 text-slate-700 font-semibold px-4 py-2 rounded-lg text-sm mt-2 sm:mt-0 w-full sm:w-auto hover:bg-slate-100">
                  Alterar Senha
                </button>
              </div>
               <div className="flex flex-col sm:flex-row justify-between items-center p-4 bg-slate-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-slate-800">Sair da Conta</h4>
                  <p className="text-sm text-slate-500">Desconectar da sua conta neste dispositivo.</p>
                </div>
                <button className="border border-slate-300 text-slate-700 font-semibold px-4 py-2 rounded-lg text-sm mt-2 sm:mt-0 w-full sm:w-auto hover:bg-slate-100 flex items-center justify-center gap-2">
                  <LogOut size={14} /> Sair
                </button>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-start p-4 bg-red-50 border border-red-200 rounded-lg">
                <div>
                  <h4 className="font-medium text-red-800">Excluir Conta</h4>
                  <p className="text-sm text-red-700">Esta ação é permanente e não pode ser desfeita. Todos os seus dados, incluindo check-ins e favoritos, serão removidos.</p>
                </div>
                 <button className="border border-red-300 text-red-700 font-semibold px-4 py-2 rounded-lg text-sm mt-2 sm:mt-0 w-full sm:w-auto hover:bg-red-100 flex-shrink-0 flex items-center justify-center gap-2">
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            </div>
          </SettingsCard>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;