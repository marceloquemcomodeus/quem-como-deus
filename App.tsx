
import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Agenda from './pages/Agenda';
import Communities from './pages/Communities';
import Passport from './pages/Passport';
import MapPage from './pages/MapPage';
import Content from './pages/Content';
import ContentDetail from './pages/ContentDetail';
import LocationDetail from './pages/LocationDetail';
import DioceseDetail from './pages/DioceseDetail';
import ArchdioceseDetail from './pages/ArchdioceseDetail';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import DynamicPage from './pages/DynamicPage';
import ScrollToTop from './components/ScrollToTop';
import SubmitParish from './pages/SubmitParish';
import SubmitEvent from './pages/SubmitEvent';
import LiturgiaPage from './pages/LiturgiaPage';
import SantoPage from './pages/SantoPage';
import ClergyDirectory from './pages/ClergyDirectory';
import ClericProfile from './pages/ClericProfile';
import SettingsPage from './pages/Settings';
import SubmitCommunity from './pages/SubmitCommunity';
import EventDetail from './pages/EventDetail';
import { DataProvider } from './contexts/DataContext';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <AuthProvider>
        <DataProvider>
          <Routes>
            {/* 1. ROTA RAIZ (PÁGINA INICIAL) - DEVE SER A PRIMEIRA DEFINIÇÃO ABSOLUTA */}
            <Route path="/" element={<Layout><Home /></Layout>} />

            {/* 2. ÁREA ADMINISTRATIVA E AUTENTICAÇÃO */}
            <Route path="/login" element={<Login />} />
            
            {/* O AdminDashboard lida com suas sub-rotas internamente (*), então basta apontar a base */}
            <Route element={<ProtectedRoute />}>
              <Route path="/admin/*" element={<AdminDashboard />} />
            </Route>

            {/* 3. ROTAS PÚBLICAS COMPLEMENTARES */}
            <Route path="/agenda" element={<Layout><Agenda /></Layout>} />
            <Route path="/agenda/:eventId" element={<Layout><EventDetail /></Layout>} />
            <Route path="/comunidades" element={<Layout><Communities /></Layout>} />
            <Route path="/comunidades/:locationId" element={<Layout><LocationDetail /></Layout>} />
            <Route path="/diocese/:id" element={<Layout><DioceseDetail /></Layout>} />
            <Route path="/arquidiocese/:id" element={<Layout><ArchdioceseDetail /></Layout>} />
            <Route path="/passaporte" element={<Layout><Passport /></Layout>} />
            <Route path="/passaporte/configuracoes" element={<Layout><SettingsPage /></Layout>} />
            <Route path="/mapa" element={<Layout><MapPage /></Layout>} />
            <Route path="/conteudo" element={<Layout><Content /></Layout>} />
            <Route path="/conteudo/:slug" element={<Layout><ContentDetail /></Layout>} />
            <Route path="/p/:slug" element={<Layout><DynamicPage /></Layout>} />
            <Route path="/cadastrar-paroquia" element={<Layout><SubmitParish /></Layout>} />
            <Route path="/cadastrar-comunidade" element={<Layout><SubmitCommunity /></Layout>} />
            <Route path="/divulgar-evento" element={<Layout><SubmitEvent /></Layout>} />
            <Route path="/liturgia" element={<Layout><LiturgiaPage /></Layout>} />
            <Route path="/santo-do-dia" element={<Layout><SantoPage /></Layout>} />
            <Route path="/clero" element={<Layout><ClergyDirectory /></Layout>} />
            <Route path="/clero/:clericId" element={<Layout><ClericProfile /></Layout>} />

            {/* FALLBACK: QUALQUER COISA DIFERENTE VAI PARA A RAIZ */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
