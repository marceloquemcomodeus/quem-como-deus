
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, MapPin, Calendar, Users, BookOpen, User, Church, PlusCircle, Home, Sparkles, Book, Loader2 } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { APP_VERSION } from '../version';

interface LayoutProps {
  children: React.ReactNode;
}

const Sidebar: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const sidebarVariants = {
    open: { x: 0 },
    closed: { x: '-100%' },
  };

  const navSections = [
    { title: 'Navegação', items: [
        { name: 'Início', path: '/', icon: <Home size={18}/> },
        { name: 'Mapa da Fé', path: '/mapa', icon: <MapPin size={18}/> },
        { name: 'Agenda', path: '/agenda', icon: <Calendar size={18}/> },
        { name: 'Comunidades', path: '/comunidades', icon: <Users size={18}/> },
      ] 
    },
    { title: 'Espiritualidade', items: [
        { name: 'Liturgia Diária', path: '/liturgia', icon: <Book size={18}/> },
        { name: 'Santo do Dia', path: '/santo-do-dia', icon: <Sparkles size={18}/> },
        { name: 'Conteúdo e Formação', path: '/conteudo', icon: <BookOpen size={18}/> },
      ]
    },
     { title: 'Comunidade', items: [
        { name: 'Divulgar Evento', path: '/divulgar-evento', icon: <PlusCircle size={18}/> },
        { name: 'Cadastrar Paróquia', path: '/cadastrar-paroquia', icon: <Church size={18}/> },
        { name: 'Cadastrar Comunidade', path: '/cadastrar-comunidade', icon: <Users size={18}/> },
      ]
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/60 z-40"
            onClick={onClose}
          />
          <motion.div
            variants={sidebarVariants}
            initial="closed"
            animate="open"
            exit="closed"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 h-full w-72 bg-white shadow-xl z-50 flex flex-col"
          >
            <div className="flex justify-between items-center p-4 border-b border-slate-200">
              <h2 className="font-bold text-lg text-primary-900">Navegação</h2>
              <button onClick={onClose} className="p-2 text-slate-500 hover:bg-slate-100 rounded-full">
                <X size={20} />
              </button>
            </div>
            <nav className="flex-grow p-4 space-y-4 overflow-y-auto">
              {navSections.map(section => (
                <div key={section.title}>
                  <h3 className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{section.title}</h3>
                  <ul className="mt-1 space-y-1">
                    {section.items.map(item => (
                       <li key={item.path}>
                         <Link to={item.path} onClick={onClose} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-700 hover:bg-slate-100 hover:text-primary-800 transition-colors font-medium">
                           {item.icon}
                           {item.name}
                         </Link>
                       </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-200">
               <Link to="/passaporte" onClick={onClose} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-slate-700 hover:bg-slate-100 hover:text-primary-800 transition-colors font-medium">
                <User size={18} />
                Passaporte do Peregrino
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};


const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const { loading, error } = useData();

  const isActive = (path: string) => location.pathname === path ? 'text-primary-600 font-semibold' : 'text-slate-600 hover:text-primary-600';

  const navItems = [
    { name: 'Início', path: '/', icon: <Church className="w-4 h-4" /> },
    { name: 'Mapa da Fé', path: '/mapa', icon: <MapPin className="w-4 h-4" /> },
    { name: 'Agenda', path: '/agenda', icon: <Calendar className="w-4 h-4" /> },
    { name: 'Comunidades', path: '/comunidades', icon: <Users className="w-4 h-4" /> },
    { name: 'Conteúdo', path: '/conteudo', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            <div className="flex items-center gap-2">
               {/* Hamburger Menu */}
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="text-slate-600 hover:text-primary-600 p-2 -ml-2"
                aria-label="Abrir menu de navegação"
              >
                <Menu className="w-6 h-6" />
              </button>
              
              {/* Logo */}
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-900 rounded-full flex items-center justify-center text-gold-500 font-bold serif">
                  Q
                </div>
                <h1 className="hidden md:block text-xl font-bold text-primary-900">Quem Como Deus</h1>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8 items-center">
              {navItems.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  className={`flex items-center gap-2 text-sm transition-colors ${isActive(item.path)}`}
                >
                  {item.icon}
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/passaporte" className="flex items-center gap-2 text-sm text-slate-600 hover:text-primary-800">
                <User className="w-5 h-5" />
                <span className="hidden md:inline">Passaporte</span>
              </Link>
              <Link to="/divulgar-evento" className="hidden lg:flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm">
                <PlusCircle className="w-4 h-4" />
                Divulgar Evento
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-slate-600 hover:text-primary-600 p-2"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <User className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation (User Actions Dropdown) */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 absolute w-full left-0 shadow-lg">
            <div className="pt-2 pb-3 space-y-1 px-4">
               <Link
                to="/passaporte"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-primary-600 hover:bg-slate-50 flex items-center gap-3"
              >
                <User className="w-4 h-4" />
                Passaporte do Peregrino
              </Link>
               <Link to="/divulgar-evento" onClick={() => setIsMobileMenuOpen(false)} className="w-full mt-2 bg-primary-600 text-white px-3 py-2 rounded-md text-base font-medium flex items-center justify-center gap-2">
                <PlusCircle className="w-4 h-4" />
                Divulgar Evento
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary-600" />
            <p className="mt-4 text-slate-500 font-medium">Carregando dados da fé...</p>
          </div>
        ) : error ? (
           <div className="flex flex-col justify-center items-center py-20 text-center px-4">
            <p className="text-red-600 font-bold text-lg">Erro ao carregar os dados.</p>
            <p className="text-slate-500 mt-2">Não foi possível conectar ao banco de dados. Verifique o console para mais detalhes.</p>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Footer */}
      <footer className="bg-primary-900 text-white pt-12 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <h3 className="font-serif text-xl font-bold text-gold-500 mb-4">Quem Como Deus</h3>
              <p className="text-primary-100 text-sm leading-relaxed">
                Conectando fiéis aos sacramentos e à vida comunitária da Igreja.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Explorar</h4>
              <ul className="space-y-2 text-sm text-primary-200">
                <li><Link to="/agenda" className="hover:text-gold-400">Agenda de Missas</Link></li>
                <li><Link to="/mapa" className="hover:text-gold-400">Mapa da Fé</Link></li>
                <li><Link to="/comunidades" className="hover:text-gold-400">Arquidioceses e Dioceses</Link></li>
                <li><Link to="/clero" className="hover:text-gold-400">Clero</Link></li>
              </ul>
            </div>
             <div>
              <h4 className="font-bold mb-4 text-white">Participe</h4>
              <ul className="space-y-2 text-sm text-primary-200">
                <li><Link to="/cadastrar-paroquia" className="hover:text-gold-400">Cadastrar Paróquia</Link></li>
                <li><Link to="/cadastrar-comunidade" className="hover:text-gold-400">Cadastrar Comunidade</Link></li>
                <li><Link to="/divulgar-evento" className="hover:text-gold-400">Divulgar Evento</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Institucional</h4>
              <ul className="space-y-2 text-sm text-primary-200">
                <li><Link to="/p/sobre-nos" className="hover:text-gold-400">Sobre Nós</Link></li>
                <li><Link to="/p/privacidade" className="hover:text-gold-400">Política de Privacidade</Link></li>
                <li><Link to="/p/termos" className="hover:text-gold-400">Termos de Uso</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">Espiritualidade</h4>
              <ul className="space-y-2 text-sm text-primary-200">
                <li><Link to="/santo-do-dia" className="hover:text-gold-400">Santo do Dia</Link></li>
                <li><Link to="/liturgia" className="hover:text-gold-400">Liturgia Diária</Link></li>
                <li><Link to="/p/consagracao" className="hover:text-gold-400">Consagração</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary-800 pt-6 text-center text-xs text-primary-100/70 flex flex-col justify-center items-center gap-3">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4">
              <span>&copy; {new Date().getFullYear()} Quem Como Deus. Ad Majorem Dei Gloriam.</span>
              <span className="hidden sm:inline text-primary-600">|</span>
              <span className="opacity-50">v{APP_VERSION}</span>
              <span className="hidden sm:inline text-primary-600">|</span>
              <Link to="/login" className="hover:text-gold-400 transition-colors">Acesso Admin</Link>
            </div>
            <p className="italic">
              Este projeto é consagrado a São Carlo Acutis, padroeiro das causas virtuais.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
