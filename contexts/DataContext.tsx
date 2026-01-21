
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  Archdiocese, Diocese, Parish, Community, EcclesialLocation, Event, 
  Cleric, Banner, BlogPost, DailyLiturgy, SaintOfDay, StaticPage, SaintProfile, ChurchLocation, ChangeReport
} from '../types';
import { supabase } from '../services/supabaseClient';

interface DataContextType {
  archdioceses: Archdiocese[];
  dioceses: Diocese[];
  parishes: Parish[];
  communities: Community[];
  ecclesialLocations: EcclesialLocation[];
  
  churchLocations: ChurchLocation[]; 
  
  clergy: Cleric[];
  events: Event[];
  banners: Banner[];
  blogPosts: BlogPost[];
  dailyLiturgies: DailyLiturgy[];
  saintsOfTheDay: SaintOfDay[];
  staticPages: StaticPage[];
  
  // New: Reports for Admin
  changeReports: ChangeReport[];
  setChangeReports: React.Dispatch<React.SetStateAction<ChangeReport[]>>;

  // Setters
  setArchdioceses: React.Dispatch<React.SetStateAction<Archdiocese[]>>;
  setDioceses: React.Dispatch<React.SetStateAction<Diocese[]>>;
  setParishes: React.Dispatch<React.SetStateAction<Parish[]>>;
  setCommunities: React.Dispatch<React.SetStateAction<Community[]>>;
  setEcclesialLocations: React.Dispatch<React.SetStateAction<EcclesialLocation[]>>;
  setEvents: React.Dispatch<React.SetStateAction<Event[]>>;
  setClergy: React.Dispatch<React.SetStateAction<Cleric[]>>;
  setBanners: React.Dispatch<React.SetStateAction<Banner[]>>;
  setBlogPosts: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  
  allChurchLocations: ChurchLocation[];
  setAllChurchLocations: React.Dispatch<React.SetStateAction<ChurchLocation[]>>;
  setChurchLocations: React.Dispatch<React.SetStateAction<ChurchLocation[]>>;
  
  allEvents: Event[];
  setAllEvents: React.Dispatch<React.SetStateAction<Event[]>>;

  loading: boolean;
  error: any;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Mappers auxiliares
const mapEvent = (e: any): Event => ({
    id: e.id,
    title: e.title,
    type: e.type,
    locationId: e.location_id,
    parishId: e.parish_id,
    communityId: e.community_id,
    ecclesialLocationId: e.ecclesial_location_id,
    celebrantId: e.celebrant_id,
    startTime: e.start_time,
    endTime: e.end_time,
    isRecurring: e.is_recurring,
    frequency: e.frequency,
    dayOfWeek: e.day_of_week,
    description: e.description,
    image: e.image,
    isBannerFeatured: e.is_banner_featured,
    status: e.status
});

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [archdioceses, setArchdioceses] = useState<Archdiocese[]>([]);
  const [dioceses, setDioceses] = useState<Diocese[]>([]);
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [ecclesialLocations, setEcclesialLocations] = useState<EcclesialLocation[]>([]);
  const [clergy, setClergy] = useState<Cleric[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [dailyLiturgies, setDailyLiturgies] = useState<DailyLiturgy[]>([]);
  const [saintsOfTheDay, setSaintsOfTheDay] = useState<SaintOfDay[]>([]);
  const [staticPages, setStaticPages] = useState<StaticPage[]>([]);
  const [changeReports, setChangeReports] = useState<ChangeReport[]>([]);
  
  const [churchLocations, setChurchLocations] = useState<ChurchLocation[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const [
          { data: archData },
          { data: dioData },
          { data: parishData },
          { data: commData },
          { data: ecclesialData },
          { data: eventData },
          { data: clergyData },
          { data: bannerData },
          { data: postData },
          { data: liturgyData },
          { data: daysData },
          { data: profilesData },
          { data: jointData },
          { data: pageData },
          { data: reportsData }
        ] = await Promise.all([
          supabase.from('archdioceses').select('*'),
          supabase.from('dioceses').select('*'),
          supabase.from('parishes').select('*'),
          supabase.from('communities').select('*'),
          supabase.from('ecclesial_locations').select('*'),
          supabase.from('events').select('*'),
          supabase.from('clergy').select('*'),
          supabase.from('banners').select('*'),
          supabase.from('blog_posts').select('*'),
          supabase.from('daily_liturgies').select('*'),
          supabase.from('saints_of_the_day').select('*'),
          supabase.from('saint_profiles').select('*'),
          supabase.from('saints_of_the_day_joint').select('*'),
          supabase.from('static_pages').select('*'),
          supabase.from('change_reports').select('*') // Only admin will see data here due to RLS, but fetch is safe
        ]);

        // 1. Administrative
        setArchdioceses((archData || []).map((a: any) => ({ ...a, updated_at: a.updated_at })));
        setDioceses((dioData || []).map((d: any) => ({
            ...d, archdioceseId: d.archdiocese_id, bishopId: d.bishop_id, updated_at: d.updated_at
        })));

        // 2. Locations
        const loadedParishes = (parishData || []).map((p: any) => ({
            ...p, dioceseId: p.diocese_id, patronSaint: p.patron_saint, foundingDate: p.founding_date, 
            placeId: p.place_id, imageUrl: p.image_url, 
            massSchedule: p.mass_schedule, confessionSchedule: p.confession_schedule, officeHours: p.office_hours,
            updated_at: p.updated_at
        }));
        setParishes(loadedParishes);

        const loadedCommunities = (commData || []).map((c: any) => ({
            ...c, parishId: c.parish_id, patronSaint: c.patron_saint,
            placeId: c.place_id, imageUrl: c.image_url, massSchedule: c.mass_schedule,
            updated_at: c.updated_at
        }));
        setCommunities(loadedCommunities);

        const loadedEcclesial = (ecclesialData || []).map((e: any) => ({
            ...e, dioceseId: e.diocese_id, placeId: e.place_id, imageUrl: e.image_url,
            massSchedule: e.mass_schedule, confessionSchedule: e.confession_schedule,
            updated_at: e.updated_at
        }));
        setEcclesialLocations(loadedEcclesial);

        // 3. Flatten for Legacy Maps/Lists Support
        const legacyLocs: ChurchLocation[] = [
            ...loadedParishes.map((p: any) => ({ ...p, type: 'Paróquia', image: p.imageUrl })),
            ...loadedCommunities.map((c: any) => ({ ...c, type: 'Comunidade', dioceseId: loadedParishes.find((p:any)=>p.id===c.parishId)?.dioceseId, image: c.imageUrl })),
            ...loadedEcclesial.map((e: any) => ({ ...e, type: e.type, image: e.imageUrl }))
        ];
        setChurchLocations(legacyLocs);

        // 4. Events
        const mappedEvents = (eventData || []).map(mapEvent);
        setEvents(mappedEvents);

        // 5. Content
        setClergy((clergyData || []).map((c: any) => ({ ...c, dioceseId: c.diocese_id, parishId: c.parish_id, ordinationDate: c.ordination_date })));
        setBanners((bannerData || []).map((b: any) => ({ ...b, imageUrl: b.image_url, ctaText: b.cta_text, eventId: b.event_id })));
        setBlogPosts((postData || []).map((p: any) => ({
            id: p.id, title: p.title, excerpt: p.excerpt, imageUrl: p.image_url, date: p.created_at || p.date, author: p.author, category: p.category, isFeatured: p.is_featured, isBannerFeatured: p.is_banner_featured || false, content: p.content,
        })));
        setDailyLiturgies(liturgyData || []);
        setStaticPages(pageData || []);

        // 6. Admin Reports
        if (reportsData) {
            setChangeReports(reportsData.map((r: any) => ({
                id: r.id, entityType: r.entity_type, entityId: r.entity_id, entityName: r.entity_name,
                description: r.description, reporterName: r.reporter_name, reporterEmail: r.reporter_email,
                reporterWhatsapp: r.reporter_whatsapp, status: r.status, createdAt: r.created_at
            })));
        }

        // 7. Saints Logic
        if (jointData && profilesData && daysData) {
            const profilesMap = new Map<string, SaintProfile>();
            profilesData.forEach((p: any) => {
                profilesMap.set(p.id, {
                    id: p.id, name: p.name, imageUrls: p.image_urls || [], bio: p.bio, prayer: p.prayer, quote: p.quote
                });
            });
            const datesMap = new Map<string, string>();
            daysData.forEach((d: any) => datesMap.set(d.id, d.date));

            const dayGroups = new Map<string, SaintProfile[]>();
            jointData.forEach((j: any) => {
                const dateString = datesMap.get(j.saints_of_the_day_id);
                const profile = profilesMap.get(j.saint_profiles_id);
                if (dateString && profile) {
                    const existing = dayGroups.get(dateString) || [];
                    dayGroups.set(dateString, [...existing, profile]);
                }
            });
            const finalSaints: SaintOfDay[] = [];
            dayGroups.forEach((saints, date) => finalSaints.push({ date, saints }));
            setSaintsOfTheDay(finalSaints.sort((a, b) => b.date.localeCompare(a.date)));
        } else {
            setSaintsOfTheDay([]);
        }

      } catch (err: any) {
        console.error("Erro DataContext:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <DataContext.Provider value={{
      archdioceses, setArchdioceses,
      dioceses, setDioceses,
      parishes, setParishes,
      communities, setCommunities,
      ecclesialLocations, setEcclesialLocations,
      churchLocations, setChurchLocations, 
      events, setEvents,
      clergy, setClergy,
      banners, setBanners,
      blogPosts, setBlogPosts,
      dailyLiturgies, setDailyLiturgies,
      saintsOfTheDay, setSaintsOfTheDay,
      staticPages, setStaticPages,
      changeReports, setChangeReports,
      allChurchLocations: churchLocations, setAllChurchLocations: setChurchLocations, 
      allEvents: events, setAllEvents: setEvents, 
      loading, error
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
