
import React, { useMemo } from 'react';
import { Routes, Route, NavLink, useNavigate, Link } from 'react-router-dom';
import { 
    LayoutDashboard, Calendar, Church, Users, Filter, FileText, Settings, LogOut, 
    ExternalLink, ArrowUp, CheckCircle, PlusCircle, Newspaper, Bell, Sparkles, 
    BookOpen, Search, Image as ImageIcon, UserCog, ClipboardList, Home, Shield,
    Activity, TrendingUp, AlertCircle, Database, Server, Clock, 
    Cpu, Zap, HardDrive, Map, Globe, Building2, MousePointer2, UploadCloud, Timer,
    FileJson, Hash, RefreshCw
} from 'lucide-react';
import ManageEvents from './ManageEvents';
import ManageParishes from './ManageParishes'; 
import ManageCommunities from './ManageCommunities';
import ManageEcclesial from './ManageEcclesial';
import PortalSettings from './PortalSettings';
import ManageStaticPages from './ManageStaticPages';
import ManageNews from './ManageNews';
import PendingSubmissions from './PendingSubmissions';
import AdminLiturgia from './AdminLiturgia';
import BulkImportLiturgia from './BulkImportLiturgia';
import BulkImportSanto from './BulkImportSanto'; 
import AdminSanto from './AdminSanto';
import ManageBanners from './ManageBanners';
import ManageUsers from './ManageUsers';
import ManageClergy from './ManageClergy';
import AuditReport from './AuditReport';
import BulkImportParishes from './BulkImportParishes';
import BulkImportSchedules from './BulkImportSchedules';
import ImageRepair from './ImageRepair'; // Importação do novo componente
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { APP_VERSION, LAST_UPDATE } from '../../version';

// --- COMPONENTES VISUAIS ---

const HierarchyCard: React.FC<{ title: string; count: number; subtitle: string; icon: React.ReactNode; gradient: string; to: string }> = ({ title, count, subtitle, icon, gradient, to }) => (
    <Link to={to} className="relative overflow-hidden bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-40 flex flex-col justify-between">
        <div className={`absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-br ${gradient} w-32 h-32 rounded-bl-full -mr-6 -mt-6`}></div>
        
        <div className="flex justify-between items-start z-10">
            <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg shadow-primary-900/10 group-hover:scale-110 transition-transform`}>
                {React.cloneElement(icon as React.ReactElement, { size: 22 })}
            </div>
            <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                <ArrowUp size={12} className="text-green-500" />
                <span className="text-[10px] font-bold text-slate-500">Ativos</span>
            </div>
        </div>
        
        <div className="z-10">
            <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-none mb-1">{count}</h3>
            <div>
                <p className="text-sm font-bold text-slate-700 leading-none">{title}</p>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">{subtitle}</p>
            </div>
        </div>
    </Link>
);

const RecentActivityFeed = () => {
    const { parishes, communities, events, blogPosts } = useData();

    // Algoritmo que unifica as listas em uma timeline única
    const feed = useMemo(() => {
        const pItems = parishes.map(i => ({ type: 'Paróquia', action: 'Território Criado', name: i.name, date: i.createdAt || new Date().toISOString(), icon: <Church size={14}/>, color: 'bg-blue-100 text-blue-700' }));
        const cItems = communities.map(i => ({ type: 'Comunidade', action: 'Capela Adicionada', name: i.name, date: i.createdAt || new Date().toISOString(), icon: <Home size={14}/>, color: 'bg-teal-100 text-teal-700' }));
        const eItems = events.map(i => ({ type: 'Evento', action: 'Agenda Publicada', name: i.title, date: i.created_at || i.startTime, icon: <Calendar size={14}/>, color: 'bg-amber-100 text-amber-700' }));
        const bItems = blogPosts.map(i => ({ type: 'Post', action: 'Conteúdo Postado', name: i.title, date: i.date, icon: <FileText size={14}/>, color: 'bg-purple-100 text-purple-700' }));

        // Junta tudo, ordena por data (mais recente) e pega os 6 primeiros
        return [...pItems, ...cItems, ...eItems, ...bItems]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 6);
    }, [parishes, communities, events, blogPosts]);

    return (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 h-full flex flex-col">
            <div className="flex justify-between items-center mb-8">
                <h3 className="font-bold text-slate-800 flex items-center gap-3 text-lg">
                    <Clock size={20} className="text-primary-600" /> Linha do Tempo
                </h3>
                <span className="text-[10px] font-black bg-slate-100 text-slate-400 px-3 py-1.5 rounded-full uppercase tracking-wider">Últimas Ações</span>
            </div>
            <div className="flex-grow space-y-0 relative">
                {/* Linha vertical */}
                <div className="absolute left-5 top-2 bottom-4 w-0.5 bg-slate-100"></div>
                
                {feed.map((item, idx) => (
                    <div key={idx} className="flex gap-5 items-start relative pb-7 last:pb-0 group">
                        <div className={`relative z-10 w-10 h-10 rounded-2xl border-4 border-white shadow-sm flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${item.color}`}>
                            {item.icon}
                        </div>
                        <div className="min-w-0 flex-grow pt-1.5">
                            <div className="flex justify-between items-start">
                                <p className="text-sm font-bold text-slate-800 truncate group-hover:text-primary-600 transition-colors">{item.name}</p>
                                <span className="text-[10px] font-mono text-slate-400 ml-2 whitespace-nowrap">
                                    {new Date(item.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                                {item.action} • <span className="opacity-70">{item.type}</span>
                            </p>
                        </div>
                    </div>
                ))}
                {feed.length === 0 && <p className="text-center text-slate-400 text-sm py-4 italic">Nenhuma atividade recente registrada.</p>}
            </div>
        </div>
    );
};

const SystemHealthPanel = () => {
    return (
        <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl shadow-slate-900/20 border border-slate-800 relative overflow-hidden flex flex-col justify-between h-full">
            {/* Efeitos de Fundo */}
            <div className="absolute top-0 right-0 p-20 bg-primary-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 p-16 bg-gold-500/5 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>
            
            <div className="relative z-10">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-bold flex items-center gap-3 text-primary-100 text-lg">
                        <Activity size={20} className="text-green-400" /> Monitoramento
                    </h3>
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-[10px] font-black tracking-widest text-green-400">OPERACIONAL</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-3 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                            <Database size={14} /> Latência DB
                        </div>
                        <div className="text-2xl font-mono font-bold text-white tracking-tight">24ms</div>
                        <div className="w-full bg-white/10 h-1.5 mt-3 rounded-full overflow-hidden">
                            <div className="bg-green-500 w-[15%] h-full rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                        </div>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-3 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                            <Cpu size={14} /> Uso de CPU
                        </div>
                        <div className="text-2xl font-mono font-bold text-white tracking-tight">12%</div>
                        <div className="w-full bg-white/10 h-1.5 mt-3 rounded-full overflow-hidden">
                            <div className="bg-blue-500 w-[12%] h-full rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div>
                        </div>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-3 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                            <HardDrive size={14} /> Armazenamento
                        </div>
                        <div className="text-2xl font-mono font-bold text-white tracking-tight">1.2 GB</div>
                        <div className="w-full bg-white/10 h-1.5 mt-3 rounded-full overflow-hidden">
                            <div className="bg-purple-500 w-[45%] h-full rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)]"></div>
                        </div>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-3 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                            <Zap size={14} /> Cache Hit
                        </div>
                        <div className="text-2xl font-mono font-bold text-white tracking-tight">98.5%</div>
                        <div className="w-full bg-white/10 h-1.5 mt-3 rounded-full overflow-hidden">
                            <div className="bg-gold-500 w-[98%] h-full rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]"></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="relative z-10 mt-8 pt-6 border-t border-white/10 text-[10px] text-slate-500 font-mono flex justify-between items-center">
                <span className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div> 
                    v{APP_VERSION} <span className="text-slate-600">• {LAST_UPDATE}</span>
                </span>
                <span className="flex items-center gap-2">PostgreSQL 15 <Server size={10}/></span>
            </div>
        </div>
    );
};

const QuickAction: React.FC<{ to: string; icon: React.ReactNode; label: string; desc: string; gradient: string }> = ({ to, icon, label, desc, gradient }) => (
    <Link to={to} className="group relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-6 hover:border-transparent hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
        <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
        
        <div className="relative z-10 flex items-center gap-5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg bg-gradient-to-br ${gradient} group-hover:scale-110 group-hover:shadow-2xl transition-all duration-300`}>
                {icon}
            </div>
            <div>
                <h4 className="font-bold text-slate-900 group-hover:text-white transition-colors text-lg">{label}</h4>
                <p className="text-xs text-slate-500 group-hover:text-white/90 transition-colors font-medium mt-1">{desc}</p>
            </div>
            <ArrowUp size={20} className="ml-auto text-slate-300 rotate-45 group-hover:text-white transition-colors" />
        </div>
    </Link>
);

const DashboardHome = () => {
    const { parishes, communities, dioceses, archdioceses, allChurchLocations, allEvents } = useData();

    // Cálculos de pendências para o painel destacado
    const pendingCount = useMemo(() => {
        const pLocs = allChurchLocations?.filter(l => l.status === 'pending') || [];
        const pEvts = allEvents?.filter(e => e.status === 'pending') || [];
        return [...pLocs, ...pEvts];
    }, [allChurchLocations, allEvents]);

    return (
        <div className="space-y-10 animate-fade-in pb-10">
            {/* Header com Saudação e Data */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                    <h2 className="text-4xl font-serif font-bold text-slate-900 tracking-tight">Centro de Controle</h2>
                    <p className="text-slate-500 mt-2 flex items-center gap-2 font-medium bg-white px-4 py-2 rounded-full border border-slate-200 w-fit shadow-sm">
                        <Clock size={16} className="text-primary-500" />
                        {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-white border border-slate-200 text-slate-600 px-6 py-3 rounded-2xl text-sm font-bold shadow-sm hover:bg-slate-50 hover:text-primary-600 transition-all flex items-center gap-2 hover:shadow-md">
                        <FileText size={18} /> Logs de Sistema
                    </button>
                    <Link to="/admin/portal-settings" className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center gap-2 active:scale-95">
                        <Settings size={18} /> Configurações
                    </Link>
                </div>
            </div>

            {/* KPIs HIERÁRQUICOS (BOTÕES SOLICITADOS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <HierarchyCard 
                    title="Arquidioceses" 
                    subtitle="Províncias Metropolitanas"
                    count={archdioceses.length} 
                    icon={<Globe />} 
                    gradient="from-indigo-500 to-purple-600"
                    to="/admin/portal-settings"
                />
                <HierarchyCard 
                    title="Dioceses" 
                    subtitle="Circunscrições Eclesiásticas"
                    count={dioceses.length} 
                    icon={<Map />} 
                    gradient="from-blue-500 to-cyan-500"
                    to="/admin/portal-settings"
                />
                <HierarchyCard 
                    title="Paróquias" 
                    subtitle="Sedes Territoriais"
                    count={parishes.length} 
                    icon={<Church />} 
                    gradient="from-emerald-500 to-teal-500"
                    to="/admin/parishes"
                />
                <HierarchyCard 
                    title="Comunidades" 
                    subtitle="Capelas Vinculadas"
                    count={communities.length} 
                    icon={<Home />} 
                    gradient="from-amber-400 to-orange-500"
                    to="/admin/communities"
                />
            </div>

            {/* Grid Assimétrico: Atividade + Saúde + Pendências (NOVO) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-auto lg:h-[450px]">
                {/* Coluna 1: Feed de Atividade (5 colunas) */}
                <div className="lg:col-span-5 h-full">
                    <RecentActivityFeed />
                </div>

                {/* Coluna 2: Status do Sistema (3 colunas) */}
                <div className="lg:col-span-3 h-full">
                    <SystemHealthPanel />
                </div>

                {/* Coluna 3: Pendências (4 colunas) - PAINEL DESTACADO */}
                <div className="lg:col-span-4 h-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col relative overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-bl-full -mr-10 -mt-10 pointer-events-none transition-transform group-hover:scale-110"></div>
                    <div className="flex justify-between items-center mb-6 relative z-10">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Bell size={20} className="text-red-500" /> Solicitações
                        </h3>
                        {pendingCount.length > 0 && <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-black animate-pulse shadow-sm">{pendingCount.length} NOVOS</span>}
                    </div>
                    
                    <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-3 relative z-10">
                        {pendingCount.length > 0 ? pendingCount.map((item: any) => (
                            <div key={item.id} className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-200 hover:bg-red-50/30 transition-colors group/item">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${item.startTime ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                                    {item.startTime ? <Calendar size={18}/> : <Church size={18}/>}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <p className="text-sm font-bold text-slate-800 truncate">{item.title || item.name}</p>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wide flex items-center gap-1">
                                        <span className={`w-1.5 h-1.5 rounded-full ${item.startTime ? 'bg-amber-500' : 'bg-blue-500'}`}></span>
                                        {item.startTime ? 'Novo Evento' : 'Nova Paróquia'}
                                    </p>
                                </div>
                                <Link to="/admin/submissions" className="p-2 bg-white rounded-lg text-slate-400 hover:text-primary-600 shadow-sm transition-colors opacity-0 group-hover/item:opacity-100">
                                    <ArrowUp size={16} className="rotate-45" />
                                </Link>
                            </div>
                        )) : (
                            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
                                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-3 shadow-inner">
                                    <CheckCircle size={32} className="text-green-500" />
                                </div>
                                <p className="text-sm font-medium text-slate-600">Tudo em dia!</p>
                                <p className="text-xs opacity-70">Nenhuma solicitação pendente.</p>
                            </div>
                        )}
                    </div>
                    {pendingCount.length > 0 && (
                        <Link to="/admin/submissions" className="mt-4 w-full py-3 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest text-center hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 relative z-10 shadow-lg shadow-slate-900/10 active:scale-95">
                            Resolver Pendências <MousePointer2 size={14} />
                        </Link>
                    )}
                </div>
            </div>

            {/* Ações Rápidas */}
            <div>
                <h3 className="text-xl font-bold text-slate-800 mb-6 ml-1 flex items-center gap-2">
                    <Zap size={20} className="text-gold-500" /> Acesso Rápido
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <QuickAction 
                        to="/admin/events" 
                        icon={<PlusCircle size={28} />} 
                        label="Novo Evento" 
                        desc="Publicar na agenda oficial" 
                        gradient="from-amber-400 to-orange-500" 
                    />
                    <QuickAction 
                        to="/admin/parishes" 
                        icon={<Building2 size={28} />} 
                        label="Cadastrar Paróquia" 
                        desc="Expandir território da fé" 
                        gradient="from-blue-500 to-indigo-600" 
                    />
                    <QuickAction 
                        to="/admin/bulk-import" 
                        icon={<UploadCloud size={28} />} 
                        label="Importar Locais" 
                        desc="Paróquias e Comunidades" 
                        gradient="from-indigo-500 to-violet-600" 
                    />
                    <QuickAction 
                        to="/admin/bulk-schedule" 
                        icon={<Timer size={28} />} 
                        label="Importar Horários" 
                        desc="Atualização em lote" 
                        gradient="from-slate-600 to-slate-800" 
                    />
                </div>
            </div>
        </div>
    );
};

// --- ESTRUTURA PRINCIPAL DO DASHBOARD ---

const AdminDashboard: React.FC = () => {
    const { user, signOut } = useAuth();
    const { allChurchLocations, allEvents } = useData();
    const navigate = useNavigate();
    
    const navLinkClass = "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all group relative overflow-hidden";
    const activeClass = "bg-primary-50 text-primary-700 shadow-sm";
    const inactiveClass = "text-slate-500 hover:bg-slate-50 hover:text-slate-900";

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    // Calcula total de pendências para o badge da sidebar
    const pendingCount = useMemo(() => {
        const pendingLocs = allChurchLocations?.filter(l => l.status === 'pending').length || 0;
        const pendingEvs = allEvents?.filter(e => e.status === 'pending').length || 0;
        return pendingLocs + pendingEvs;
    }, [allChurchLocations, allEvents]);

    return (
        <div className="min-h-screen bg-slate-50/50 flex font-sans">
            {/* Sidebar */}
            <aside className="w-80 bg-white border-r border-slate-200 flex flex-col fixed h-full z-20 shadow-[4px_0_40px_rgba(0,0,0,0.02)]">
                <div className="p-8 border-b border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-800 to-primary-900 rounded-2xl flex items-center justify-center text-gold-400 font-black serif text-2xl shadow-xl shadow-primary-900/20 ring-4 ring-primary-50">Q</div>
                    <div>
                        <h1 className="font-black text-primary-900 text-lg leading-none tracking-tight">Painel Admin</h1>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">v{APP_VERSION}</span>
                        </div>
                    </div>
                </div>
                
                <nav className="flex-grow p-6 space-y-1.5 overflow-y-auto custom-scrollbar">
                    <NavLink to="/admin" end className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><LayoutDashboard size={20} /> Dashboard</NavLink>
                    
                    <div className="px-4 pt-8 pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> Estrutura
                    </div>
                    <NavLink to="/admin/portal-settings" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Filter size={20} /> Arq. e Dioceses</NavLink>
                    <NavLink to="/admin/parishes" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Church size={20} /> Paróquias</NavLink>
                    <NavLink to="/admin/communities" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Home size={20} /> Comunidades</NavLink>
                    <NavLink to="/admin/ecclesial" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Shield size={20} /> Locais Eclesiais</NavLink>
                    <NavLink to="/admin/events" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Calendar size={20} /> Eventos</NavLink>

                    <div className="px-4 pt-8 pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> Editorial
                    </div>
                    <NavLink to="/admin/news" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Newspaper size={20} /> Notícias e Artigos</NavLink>
                    <NavLink to="/admin/banners" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><ImageIcon size={20} /> Banners da Home</NavLink>
                    <NavLink to="/admin/static-content" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><FileText size={20} /> Páginas Estáticas</NavLink>

                    <div className="px-4 pt-8 pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> Espiritualidade
                    </div>
                    <NavLink to="/admin/liturgia" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><BookOpen size={20} /> Liturgia Diária</NavLink>
                    <NavLink to="/admin/santos" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Sparkles size={20} /> Santos do Dia</NavLink>

                    <div className="px-4 pt-8 pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> Gestão
                    </div>
                    <NavLink to="/admin/clergy" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Users size={20} /> Clero</NavLink>
                    <NavLink to="/admin/users" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><UserCog size={20} /> Usuários</NavLink>

                    <div className="px-4 pt-8 pb-3 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> Sistema
                    </div>
                    <NavLink to="/admin/bulk-import" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><UploadCloud size={20} /> Importar Locais</NavLink>
                    <NavLink to="/admin/bulk-schedule" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Timer size={20} /> Importar Horários</NavLink>
                    <NavLink to="/admin/bulk-liturgy" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><FileJson size={20} /> Importar Liturgia</NavLink>
                    <NavLink to="/admin/bulk-santo" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Sparkles size={20} /> Importar Santos</NavLink>
                    <NavLink to="/admin/image-repair" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><RefreshCw size={20} /> Reparar Imagens</NavLink> {/* Nova Rota */}
                    <NavLink to="/admin/submissions" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}>
                        <div className="flex items-center justify-between w-full">
                            <span className="flex items-center gap-3"><Bell size={20} /> Solicitações</span>
                            {pendingCount > 0 && (
                                <span className="bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-lg min-w-[24px] text-center shadow-md shadow-red-500/30 animate-pulse">
                                    {pendingCount}
                                </span>
                            )}
                        </div>
                    </NavLink>
                    <NavLink to="/admin/audit-report" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><ClipboardList size={20} /> Relatório Geral</NavLink>
                </nav>

                <div className="p-6 border-t border-slate-100 space-y-3 bg-slate-50/50">
                     <a href="/#/" target="_blank" rel="noopener noreferrer" className={`${navLinkClass} ${inactiveClass}`}>
                        <ExternalLink size={20} /> Ver Site Ao Vivo
                    </a>
                    <NavLink to="/admin/account-settings" className={({isActive}) => `${navLinkClass} ${isActive ? activeClass : inactiveClass}`}><Settings size={20} /> Minha Conta</NavLink>
                    <button onClick={handleSignOut} className={`${navLinkClass} ${inactiveClass} w-full text-red-600 hover:bg-red-50 hover:text-red-700`}><LogOut size={20} /> Sair do Sistema</button>
                </div>
            </aside>

            {/* Content Area */}
            <div className="flex-grow ml-80 flex flex-col min-w-0">
                 {/* Header */}
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 py-4 sticky top-0 z-30 flex justify-between items-center h-24 shadow-sm">
                    <div className="relative w-full max-w-lg">
                        <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input type="text" placeholder="Pesquisar em todo o painel..." className="w-full bg-slate-100 border-transparent rounded-[1.2rem] pl-12 pr-6 py-3.5 text-sm font-medium focus:ring-2 focus:ring-primary-500 focus:bg-white focus:border-transparent transition-all shadow-inner" />
                    </div>
                    <div className="flex items-center gap-8">
                        <button 
                            onClick={() => navigate('/admin/submissions')}
                            className="relative p-3 rounded-2xl text-slate-500 hover:bg-slate-100 transition-colors group"
                            title={pendingCount > 0 ? `${pendingCount} solicitações pendentes` : "Nenhuma notificação"}
                        >
                            <Bell size={24} className="group-hover:text-primary-600 transition-colors"/>
                            {pendingCount > 0 && (
                                <span className="absolute top-2.5 right-2.5 flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white"></span>
                                </span>
                            )}
                        </button>
                        <div className="w-px h-10 bg-slate-200"></div>
                        <div className="flex items-center gap-4 pl-2">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-bold text-slate-800">{user?.email?.split('@')[0]}</p>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded-lg inline-block mt-1">Super Admin</p>
                            </div>
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-blue-400 p-0.5 shadow-lg shadow-primary-500/30">
                                <img src="https://picsum.photos/200/200?random=99" alt="Admin" className="w-full h-full rounded-[14px] object-cover border-2 border-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-grow p-10 max-w-[1920px] mx-auto w-full">
                    <Routes>
                        <Route index element={<DashboardHome />} />
                        <Route path="news" element={<ManageNews />} />
                        <Route path="banners" element={<ManageBanners />} />
                        <Route path="liturgia" element={<AdminLiturgia />} />
                        <Route path="santos" element={<AdminSanto />} />
                        <Route path="events" element={<ManageEvents />} />
                        <Route path="parishes" element={<ManageParishes />} />
                        <Route path="communities" element={<ManageCommunities />} />
                        <Route path="ecclesial" element={<ManageEcclesial />} />
                        <Route path="clergy" element={<ManageClergy />} />
                        <Route path="users" element={<ManageUsers />} />
                        <Route path="submissions" element={<PendingSubmissions />} />
                        <Route path="portal-settings" element={<PortalSettings />} />
                        <Route path="audit-report" element={<AuditReport />} />
                        <Route path="bulk-import" element={<BulkImportParishes />} />
                        <Route path="bulk-schedule" element={<BulkImportSchedules />} />
                        <Route path="bulk-liturgy" element={<BulkImportLiturgia />} />
                        <Route path="bulk-santo" element={<BulkImportSanto />} /> 
                        <Route path="image-repair" element={<ImageRepair />} /> {/* Rota Nova */}
                        <Route path="static-content" element={<ManageStaticPages />} />
                        <Route path="account-settings" element={<div>Configurações da Conta</div>} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
