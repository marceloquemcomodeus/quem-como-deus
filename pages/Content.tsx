
import React from 'react';
import { Link } from 'react-router-dom';
// Fix: Use data from DataContext instead of mockData
import { useData } from '../contexts/DataContext';
import { Mail, Hash, BookOpen, Loader2 } from 'lucide-react';
import ContentDashboard from '../components/ContentDashboard';

const Content: React.FC = () => {
  const { blogPosts: BLOG_POSTS, loading } = useData();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary-600" size={48} />
      </div>
    );
  }

  // Safety check for empty posts
  if (!BLOG_POSTS || BLOG_POSTS.length === 0) {
    return (
      <div className="text-center py-20 max-w-7xl mx-auto px-4">
        <div className="bg-slate-50 rounded-xl p-10 border border-slate-200">
            <h2 className="text-2xl font-serif font-bold text-slate-800">Nenhum conteúdo disponível no momento.</h2>
            <p className="text-slate-500 mt-2">Nossa equipe está preparando novos artigos e notícias. Volte em breve!</p>
            <Link to="/" className="mt-6 inline-block text-primary-600 font-semibold hover:underline">
                Voltar para a Home
            </Link>
        </div>
      </div>
    );
  }

  const mainPost = BLOG_POSTS.find(p => p.isFeatured) || BLOG_POSTS[0];
  
  // Additional safety check although length > 0 ensures this usually doesn't happen
  if (!mainPost) return null;

  const secondaryPosts = BLOG_POSTS.filter(p => p.id !== mainPost.id).slice(0, 4);
  const feedPosts = BLOG_POSTS.filter(p => p.id !== mainPost.id && !secondaryPosts.some(sp => sp.id === p.id));
  const popularPosts = [...BLOG_POSTS].sort((a,b) => b.id.length % 5 - a.id.length % 5).slice(0, 5); // Mock popularity

  const topics = ['Vaticano', 'JMJ', 'Quaresma', 'Advento', 'Santos', 'Mariologia', 'Bioética'];

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {/* Main Post */}
          <Link to={`/conteudo/${mainPost.id}`} className="group relative rounded-xl overflow-hidden shadow-lg h-[450px]">
            <img src={mainPost.imageUrl} alt={mainPost.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
            <div className="absolute bottom-0 p-6 text-white">
              <span className="text-xs font-bold bg-gold-500 text-primary-900 px-2 py-1 rounded">{mainPost.category}</span>
              <h2 className="text-3xl font-serif font-bold mt-2 leading-tight drop-shadow-md">{mainPost.title}</h2>
              <p className="text-sm mt-2 text-slate-200 line-clamp-2">{mainPost.excerpt}</p>
            </div>
          </Link>
          {/* Secondary Grid */}
          <div className="grid grid-cols-2 grid-rows-2 gap-6">
            {secondaryPosts.map(post => (
              <Link key={post.id} to={`/conteudo/${post.id}`} className="group relative rounded-xl overflow-hidden shadow-lg">
                <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                <div className="absolute bottom-0 p-4 text-white">
                  <span className="text-[10px] font-bold bg-primary-600 text-white px-2 py-0.5 rounded">{post.category}</span>
                  <h3 className="text-base font-serif font-bold mt-1 leading-tight line-clamp-2">{post.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
        
        {/* Main content grid with sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
             <h2 className="text-3xl font-serif font-bold text-slate-800 pb-3 mb-6 border-b-4 border-primary-600">Últimas Publicações</h2>
            <div className="space-y-8">
              {feedPosts.length > 0 ? feedPosts.map(post => (
                <Link key={post.id} to={`/conteudo/${post.id}`} className="group grid grid-cols-3 gap-6 items-center">
                  <div className="col-span-1 rounded-lg overflow-hidden h-32">
                     <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs font-bold text-primary-600 uppercase">{post.category}</span>
                    <h3 className="text-xl font-serif font-bold text-slate-900 mt-1 group-hover:text-primary-700">{post.title}</h3>
                    <p className="text-sm text-slate-500 mt-2 line-clamp-2">{post.excerpt}</p>
                    <div className="text-xs text-slate-400 mt-2">
                      <span>{post.author}</span> &bull; <span>{new Date(post.date).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>
                </Link>
              )) : (
                  <p className="text-slate-500 italic">Nenhuma outra publicação encontrada.</p>
              )}
            </div>
            
            {/* Content Dashboard Hub */}
            <ContentDashboard />
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-8 sticky top-24 self-start">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <h3 className="font-serif font-bold text-xl text-slate-800 pb-2 border-b-2 border-slate-200 mb-4">Mais Lidas</h3>
              <ul className="space-y-4">
                {popularPosts.map((p, index) => (
                  <li key={p.id}>
                    <Link to={`/conteudo/${p.id}`} className="group flex items-start gap-4">
                      <div className="font-bold text-3xl text-slate-200 group-hover:text-primary-600 transition-colors pt-1">0{index + 1}</div>
                      <div>
                        <h4 className="font-bold text-slate-800 leading-tight group-hover:text-primary-700 transition-colors line-clamp-2">{p.title}</h4>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-serif font-bold text-xl text-slate-800 pb-2 border-b-2 border-slate-200 mb-4 flex items-center gap-2"><Hash size={20} className="text-primary-500"/> Tópicos em Destaque</h3>
                <div className="flex flex-wrap gap-2">
                    {topics.map(topic => (
                        <Link key={topic} to="#" className="bg-slate-100 text-slate-600 text-xs font-bold px-3 py-1.5 rounded-full hover:bg-primary-100 hover:text-primary-800 transition-colors">
                            #{topic}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="bg-primary-900 p-6 rounded-xl shadow-lg text-white text-center">
              <BookOpen className="w-10 h-10 text-gold-500 mx-auto mb-2" />
              <h3 className="font-serif font-bold text-xl mb-2">Assine nossa Newsletter</h3>
              <p className="text-sm text-primary-200 mb-4">Receba os melhores conteúdos diretamente em seu e-mail.</p>
              <form className="space-y-2">
                <input type="email" placeholder="Seu melhor e-mail" className="w-full px-3 py-2 border border-primary-700 bg-primary-800 rounded-lg text-sm placeholder:text-primary-400 focus:ring-2 focus:ring-gold-500" />
                <button type="submit" className="w-full bg-gold-500 text-primary-900 font-bold py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-gold-400 transition-colors">
                  <Mail size={16} /> Inscrever-se
                </button>
              </form>
            </div>
          </aside>
        </div>

      </div>
    </div>
  );
};

export default Content;
