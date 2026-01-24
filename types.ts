
// ... (mantenha as interfaces anteriores intactas, apenas adicione/modifique o necessário)

// Adicione updated_at em todas as interfaces de local
export interface Archdiocese {
  id: string;
  name: string;
  state: string;
  region: string;
  bio?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  image_url?: string;
  curia_hours?: string;
  updated_at?: string; // Novo
}

export interface Diocese {
  id: string;
  name: string;
  archdioceseId: string;
  bishopId?: string;
  bio?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  image_url?: string;
  curia_hours?: string;
  updated_at?: string; // Novo
}

export interface Parish {
  id: string;
  // ... campos existentes ...
  status: 'pending' | 'approved' | 'rejected';
  updated_at?: string; // Novo
  // ... adicione updated_at nas outras interfaces abaixo (Community, EcclesialLocation) se necessário no seu código
  // Para brevidade, assuma que o tipo ChurchLocation (Legacy) vai receber isso dinamicamente.
}

// ...

export interface ChangeReport {
    id: string;
    entityType: 'parish' | 'community' | 'diocese' | 'archdiocese' | 'ecclesial';
    entityId: string;
    entityName: string;
    description: string;
    reporterName: string;
    reporterEmail: string;
    reporterWhatsapp: string;
    status: 'pending' | 'reviewed' | 'rejected';
    createdAt: string;
}

// ... restante do arquivo ...
export interface ScheduleItem {
  day: string;
  times: string[];
}

// 1. PARÓQUIA (Entidade Canônica Sede)
export interface Parish {
  id: string;
  name: string;
  dioceseId: string;
  patronSaint?: string;
  foundingDate?: string;
  
  address: string;
  city: string;
  state: string;
  neighborhood?: string;
  zipCode?: string; 
  lat?: number;
  lng?: number;
  placeId?: string;
  
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  
  imageUrl?: string;
  description?: string;
  
  massSchedule?: ScheduleItem[];
  confessionSchedule?: ScheduleItem[];
  officeHours?: ScheduleItem[];
  
  status: 'pending' | 'approved' | 'rejected';
  updated_at?: string;
}

// 2. COMUNIDADE (Capela dependente)
export interface Community {
  id: string;
  name: string;
  parishId: string; 
  patronSaint?: string;
  
  address: string;
  city: string;
  state: string;
  neighborhood?: string;
  lat?: number;
  lng?: number;
  placeId?: string;
  
  phone?: string;
  whatsapp?: string;
  
  imageUrl?: string;
  description?: string;
  
  massSchedule?: ScheduleItem[];
  
  status: 'pending' | 'approved' | 'rejected';
  updated_at?: string;
}

// 3. LOCAL ECLESIAL (Santuários, Seminários, etc.)
export type EcclesialType = 'Santuário' | 'Mosteiro' | 'Seminário' | 'Cúria' | 'Catedral' | 'Reitoria' | 'Basílica';

export interface EcclesialLocation {
  id: string;
  name: string;
  type: EcclesialType;
  dioceseId: string; 
  
  address?: string;
  city?: string;
  state?: string;
  lat?: number;
  lng?: number;
  placeId?: string;
  
  phone?: string;
  website?: string;
  imageUrl?: string;
  description?: string;
  
  massSchedule?: ScheduleItem[];
  confessionSchedule?: ScheduleItem[];
  
  status: 'pending' | 'approved' | 'rejected';
  updated_at?: string;
}

// 4. EVENTOS (Unificado mas com FKs opcionais exclusivas)
export interface Event {
  id: string;
  title: string;
  type: 'Missa' | 'Confissão' | 'Adoração' | 'Festa' | 'Grupo de Oração' | 'Retiro' | 'Show' | 'Reunião';
  
  locationId: string; 
  parishId?: string;
  communityId?: string;
  ecclesialLocationId?: string;
  
  celebrantId?: string;
  
  startTime: string; 
  endTime?: string; 
  
  isRecurring: boolean;
  frequency?: 'weekly' | 'monthly' | 'once';
  dayOfWeek?: number; 
  
  description?: string;
  image?: string;
  
  isBannerFeatured: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export type ChurchLocationType = 'Paróquia' | 'Catedral' | 'Santuário' | 'Basílica' | 'Reitoria' | 'Capela' | 'Comunidade' | 'Instituição';
export interface ChurchLocation { 
    id: string; 
    name: string; 
    type: ChurchLocationType; 
    updated_at?: string;
    [key:string]: any 
}

export type ClericRole = 'Arcebispo' | 'Bispo' | 'Padre' | 'Diácono' | 'Cardeal' | 'Monsenhor';

export interface Cleric {
  id: string;
  name: string;
  title: string;
  role: ClericRole;
  dioceseId: string;
  parishId?: string;
  avatar: string;
  bio: string;
  ordinationDate?: string;
  birthday?: string;
  facebook?: string;
  instagram?: string;
  website?: string;
}

export interface Banner {
  id: string;
  type: 'manual' | 'event' | 'external';
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText?: string;
  link?: string;
  eventId?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  date: string;
  author: string;
  category: 'Formação' | 'Notícias' | 'Espiritualidade' | 'Santo do Dia' | 'Juventude';
  isFeatured?: boolean;
  isBannerFeatured?: boolean;
  content?: string;
}

export type LiturgicalColor = 'Verde' | 'Branco' | 'Roxo' | 'Vermelho' | 'Rosa' | 'Preto';

// Tornando 'text' opcional para suportar o novo modo apenas referencial
export interface Reading { reference: string; text?: string; }
export interface Psalm { reference: string; response?: string; text?: string; }
export interface Gospel { acclamation?: string; reference: string; text?: string; }

export interface DailyLiturgy {
  date: string;
  season: string;
  liturgical_color: LiturgicalColor;
  first_reading: Reading;
  psalm: Psalm;
  second_reading: Reading | null;
  gospel: Gospel;
  reflection?: string; // Opcional/Depreciado
  external_link?: string; // Novo: Link para CNBB
}

export interface SaintProfile {
  id: string;
  name: string;
  imageUrls: string[];
  bio?: string; // Opcional/Depreciado
  prayer?: string; // Opcional/Depreciado
  quote?: string; // Opcional/Depreciado
  external_link?: string; // Novo: Link para Canção Nova
}

export interface SaintOfDay {
  date: string;
  saints: SaintProfile[];
}

export interface StaticPage {
    slug: string;
    title: string;
    type: 'spiritual' | 'institutional';
    content: string;
}

export interface UserBadge {
    id: string;
    name: string;
    icon: string;
    description: string;
}

export interface FavoriteItem {
    id: string;
    type: 'reading' | 'saint';
    title: string;
    reference?: string;
    date: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  badges: UserBadge[];
  checkins: number;
  favorites: string[];
}
