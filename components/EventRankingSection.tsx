import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { ArrowRight, ChevronLeft, ChevronRight, Newspaper, Calendar } from 'lucide-react';
import { Banner, BlogPost, Event } from '../types';

const BannerCarousel: React.FC = () => {
    const { banners: BANNERS, events: EVENTS, churchLocations: CHURCH_LOCATIONS, blogPosts: BLOG_POSTS } = useData();
    const [currentIndex, setCurrentIndex] = useState(0);

    const slides = useMemo(() => {
        const now = new Date();

        // 1. Processar Banners Fixos Manuais
        const baseSlides = BANNERS.map(banner => {
            if (banner.type === 'event' && banner.eventId) {
                const event = EVENTS.find(e => e.id === banner.eventId);
                if (event) {
                    const location = CHURCH_LOCATIONS.find(l => l.id === event.locationId);
                    const eventDate = new Date(event.startTime);
                    const formattedDate = eventDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

                    return {
                        ...banner,
                        title: event.title,
                        subtitle: `Em ${location?.name || 'local a confirmar'} no dia ${formattedDate}.`,
                        imageUrl: event.image || banner.imageUrl,
                        ctaText: 'Ver Evento',
                        link: `/agenda/${event.id}`
                    } as Banner;
                }
            }
            return banner;
        });

        // 2. Processar Eventos marcados como Banner Featured (com validação de data)
        const eventAutoSlides = EVENTS
            .filter(event => {
                if (!event.isBannerFeatured) return false;
                const expiry = event.endTime ? new Date(event.endTime) : new Date(event.startTime);
                // Dá uma margem de 3 horas após o início se não houver data de término
                if (!event.endTime) expiry.setHours(expiry.getHours() + 3);
                return expiry >= now;
            })
            .map(event => {
                const location = CHURCH_LOCATIONS.find(l => l.id === event.locationId);
                const eventDate = new Date(event.startTime);
                const formattedDate = eventDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

                return {
                    id: `event-auto-${event.id}`,
                    title: event.title,
                    subtitle: `${location?.name || 'Local'} • ${formattedDate}`,
                    imageUrl: event.image || location?.image || 'https://picsum.photos/1200/600?random=church_event',
                    ctaText: 'Ver Evento',
                    link: `/agenda/${event.id}`,
                    type: 'manual'
                } as Banner;
            });

        // 3. Processar Notícias marcadas para Banner
        const newsSlides = BLOG_POSTS
            .filter(post => post.isBannerFeatured)
            .map(post => ({
                id: `news-${post.id}`,
                title: post.title,
                subtitle: post.excerpt,
                imageUrl: post.imageUrl,
                ctaText: 'Ler Notícia',
                link: `/conteudo/${post.id}`,
                type: 'manual'
            } as Banner));

        return [...baseSlides, ...eventAutoSlides, ...newsSlides];
    }, [BANNERS, EVENTS, CHURCH_LOCATIONS, BLOG_POSTS]);
    
    if (!slides || slides.length === 0) {
        return (
            <div className="h-full w-full rounded-3xl bg-slate-100 flex items-center justify-center border border-slate-200">
                <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Aguardando Destaques...</p>
            </div>
        );
    }

    const nextSlide = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + slides.length) % slides.length);
    };

    useEffect(() => {
        const timer = setTimeout(nextSlide, 7000);
        return () => clearTimeout(timer);
    }, [currentIndex, slides.length]);

    const renderLink = (slide: Banner, children: React.ReactNode) => {
        if (!slide.link) return <>{children}</>;
        if (slide.type === 'external') {
            return <a href={slide.link} target="_blank" rel="noopener noreferrer">{children}</a>;
        }
        return <Link to={slide.link}>{children}</Link>;
    };
    
    const slide = slides[currentIndex];

    return (
        <div className="h-full w-full rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative group">
            <AnimatePresence initial={false} mode="wait">
                <motion.div
                    key={slide.id || currentIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0 w-full h-full"
                >
                    <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"></div>
                </motion.div>
            </AnimatePresence>

            <div className="absolute bottom-0 left-0 p-8 md:p-10 text-white w-full z-10">
                <div className="flex items-center gap-2 mb-3">
                    {slide.id.toString().startsWith('news-') && (
                        <span className="bg-gold-500 text-primary-900 text-[8px] font-black uppercase px-2 py-0.5 rounded tracking-tighter flex items-center gap-1">
                            <Newspaper size={10} /> Notícia em Foco
                        </span>
                    )}
                    {slide.id.toString().startsWith('event-auto-') && (
                        <span className="bg-primary-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded tracking-tighter flex items-center gap-1">
                            <Calendar size={10} /> Evento em Destaque
                        </span>
                    )}
                </div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold drop-shadow-md leading-tight max-w-2xl">{slide.title}</h2>
                <p className="mt-3 text-sm md:text-base text-slate-200 drop-shadow-sm max-w-xl line-clamp-2 italic">{slide.subtitle}</p>
                
                {slide.ctaText && renderLink(slide, 
                    <div className="mt-6 inline-flex items-center gap-3 bg-white text-primary-900 font-black uppercase text-[10px] tracking-widest py-3.5 px-8 rounded-2xl hover:bg-gold-400 hover:text-primary-900 transition-all shadow-2xl active:scale-95">
                        {slide.ctaText}
                        <ArrowRight size={14} />
                    </div>
                )}
            </div>

            <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 backdrop-blur text-white p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all z-10">
                <ChevronLeft size={24} />
            </button>
            <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 backdrop-blur text-white p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all z-10">
                <ChevronRight size={24} />
            </button>

            <div className="absolute bottom-6 right-10 flex gap-2 z-10">
                {slides.map((_, index) => (
                    <button key={index} onClick={() => setCurrentIndex(index)} className={`h-1.5 rounded-full transition-all ${currentIndex === index ? 'w-8 bg-gold-400' : 'w-2 bg-white/30'}`}></button>
                ))}
            </div>
        </div>
    );
};

export default BannerCarousel;
