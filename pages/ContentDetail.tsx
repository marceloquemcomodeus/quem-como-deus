
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { Calendar, User, Clock, Share2, Link as LinkIcon, Mail, BookOpen, Star } from 'lucide-react';

const ContentDetail: React.FC = () => {
  const { blogPosts: BLOG_POSTS } = useData();
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find(p => p.id === slug);
  const relatedPosts = BLOG_POSTS.filter(p => p.id !== slug).slice(0, 3);

  const authorDetails = {
    'Redação Quem Como Deus': { bio: 'Equipe de conteúdo dedicada a produzir material de formação e espiritualidade para o portal.', avatar: 'https://picsum.photos/100/100?random=98' },
    'Diácono Pedro': { bio: 'Diácono permanente da Diocese de Santo Amaro, especialista em Mariologia.', avatar: 'https://picsum.photos/100/100?random=97' },
    'Pe. Paulo': { bio: 'Sacerdote diocesano, mestre em Teologia Moral e pároco na Paróquia Santa Rita.', avatar: 'https://picsum.photos/100/100?random=96' }
  };
  const author = authorDetails[post?.author as keyof typeof authorDetails] || authorDetails['Redação Quem Como Deus'];
  
  if (!post) {
    return (
      <div className="text-center py-20 max-w-3xl mx-auto px-4">
        <h1 className="text-4xl font-serif font-bold text-slate-900">Artigo não encontrado</h1>
        <p className="text-slate-500 mt-4">O conteúdo que você está procurando não existe ou foi movido.</p>
        <Link to="/conteudo" className="mt-6 inline-block bg-primary-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors">
          Ver todos os artigos
        </Link>
      </div>
    );
  }

  // Formatação de Data e Hora padrão grandes portais
  const postDate = new Date(post.date);
  const formattedDateTime = `${postDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })} às ${postDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <header className="relative h-96">
        <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full">
          <div className="max-w-5xl mx-auto px-6 pb-12">
            <span className="bg-gold-500 text-primary-900 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded">
                {post.category}
            </span>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mt-4 drop-shadow-lg leading-tight">{post.title}</h1>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Main Content */}
          <main className="lg:col-span-8">
            {/* Meta */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 mb-8 border-b border-slate-200 pb-6">
              <div className="flex items-center gap-2">
                <User size={14} className="text-primary-600" /> <span>Por <strong>{post.author}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-primary-600" /> <span>{formattedDateTime}</span>
              </div>
            </div>

            {/* ARTIGO REAL - white-space: pre-wrap para obedecer parágrafos */}
            <article className="max-w-none font-serif text-lg leading-relaxed text-slate-700 whitespace-pre-wrap">
              {post.content || post.excerpt}
            </article>

            {/* Share and Author */}
            <div className="mt-12 space-y-10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="font-black text-[10px] uppercase tracking-widest text-slate-400">Compartilhar Conteúdo</span>
                <div className="flex items-center gap-2">
                  <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-white hover:shadow-md transition-all"><Share2 size={18} /></button>
                  <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-primary-600 hover:bg-white hover:shadow-md transition-all"><LinkIcon size={18} /></button>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-8 bg-white border border-slate-200 rounded-3xl shadow-sm">
                 <img src={author.avatar} alt={post.author} className="w-16 h-16 rounded-2xl object-cover shadow-md" />
                 <div>
                   <p className="text-[10px] font-black text-primary-600 uppercase tracking-widest">Sobre o Autor</p>
                   <h4 className="font-bold text-xl text-slate-900 mt-1">{post.author}</h4>
                   <p className="text-sm text-slate-600 mt-2 leading-relaxed italic">{author.bio}</p>
                 </div>
              </div>
            </div>
          </main>
          
          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <h3 className="font-serif font-bold text-xl text-slate-800 mb-6 border-b border-slate-200 pb-3">Destaques da Redação</h3>
              <ul className="space-y-6">
                {relatedPosts.map((p, idx) => (
                  <li key={p.id}>
                    <Link to={`/conteudo/${p.id}`} className="group flex items-start gap-3">
                      <div className="font-black text-3xl text-slate-200 group-hover:text-primary-600 transition-colors">0{idx + 1}</div>
                      <div>
                        <h4 className="font-bold text-slate-800 leading-tight group-hover:text-primary-700 transition-colors line-clamp-2">{p.title}</h4>
                        <p className="text-[10px] font-black uppercase text-slate-400 mt-1">{p.category}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
             <div className="bg-primary-900 p-8 rounded-3xl shadow-xl text-white">
              <h3 className="font-serif font-bold text-xl text-gold-500 mb-2">Newsletter</h3>
              <p className="text-xs text-primary-200 mb-6">Receba as principais notícias da Igreja no seu e-mail.</p>
              <form className="space-y-3">
                <input type="email" placeholder="Seu e-mail..." className="w-full px-4 py-3 bg-primary-800 border border-primary-700 rounded-xl text-sm focus:ring-2 focus:ring-gold-500 outline-none" />
                <button type="submit" className="w-full bg-gold-500 text-primary-900 font-black uppercase text-[10px] tracking-widest py-4 rounded-xl hover:bg-gold-400 transition-colors">
                  Cadastrar Agora
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ContentDetail;
