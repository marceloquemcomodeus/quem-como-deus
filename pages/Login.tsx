import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Church, Mail, KeyRound, TriangleAlert, Loader2 } from 'lucide-react';
import { supabase } from '../services/supabaseClient';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setError(error.message);
    } else {
      navigate('/admin');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-primary-900 text-white flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/az-subtle.png')]"></div>
      <div className="absolute top-0 left-0 -mt-20 -ml-20 w-72 h-72 bg-gold-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 -mb-20 -mr-20 w-72 h-72 bg-primary-500/10 rounded-full blur-3xl"></div>
      
      <div className="w-full max-w-md bg-primary-800/50 backdrop-blur-lg rounded-2xl shadow-2xl p-8 z-10 border border-primary-700">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-primary-900 rounded-full flex items-center justify-center text-gold-500 font-bold serif text-xl">
              Q
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">Quem Como Deus</h1>
            </div>
          </Link>
          <p className="text-primary-200">Acesso ao Painel Administrativo.</p>
        </div>
        
        <form className="space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-300 text-sm rounded-lg p-3 flex items-center gap-2">
              <TriangleAlert className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-primary-200 mb-2">E-mail</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-primary-400" />
              </div>
              <input 
                type="email" 
                id="email" 
                name="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@quemcomodeus.com"
                className="block w-full pl-10 pr-3 py-3 bg-primary-900/50 border border-primary-700 rounded-lg text-white placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="password" className="block text-sm font-medium text-primary-200">Senha</label>
              <a href="#" className="text-sm text-primary-300 hover:text-gold-400">Esqueceu a senha?</a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-primary-400" />
              </div>
              <input 
                type="password" 
                id="password" 
                name="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="block w-full pl-10 pr-3 py-3 bg-primary-900/50 border border-primary-700 rounded-lg text-white placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:border-gold-500"
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gold-500 hover:bg-gold-600 text-primary-900 font-bold py-3 px-4 rounded-lg transition-colors shadow-lg flex items-center justify-center gap-2 disabled:bg-gold-400/70"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
