
import { Archdiocese, Diocese, Cleric, ChurchLocation, Event, Banner, BlogPost, DailyLiturgy, SaintOfDay, SaintProfile } from '../types';

// HIERARQUIA REAL DO BRASIL (Amostra representativa da carga de 219 dioceses)
export const MOCK_ARCHDIOCESES: Archdiocese[] = [
    { id: 'a_belem', name: 'Arquidiocese de Belém do Pará', state: 'PA', region: 'Norte' },
    { id: 'a_manaus', name: 'Arquidiocese de Manaus', state: 'AM', region: 'Norte' },
    { id: 'a_salvador', name: 'Arquidiocese de São Salvador da Bahia', state: 'BA', region: 'Nordeste' },
    { id: 'a_olinda', name: 'Arquidiocese de Olinda e Recife', state: 'PE', region: 'Nordeste' },
    { id: 'a_brasilia', name: 'Arquidiocese de Brasília', state: 'DF', region: 'Centro-Oeste' },
    { id: 'a_sp', name: 'Arquidiocese de São Paulo', state: 'SP', region: 'Sudeste' },
    { id: 'a_rj', name: 'Arquidiocese de São Sebastião do Rio de Janeiro', state: 'RJ', region: 'Sudeste' },
    { id: 'a_bh', name: 'Arquidiocese de Belo Horizonte', state: 'MG', region: 'Sudeste' },
    { id: 'a_botucatu', name: 'Arquidiocese de Botucatu', state: 'SP', region: 'Sudeste' },
    { id: 'a_poa', name: 'Arquidiocese de Porto Alegre', state: 'RS', region: 'Sul' },
    { id: 'a_curitiba', name: 'Arquidiocese de Curitiba', state: 'PR', region: 'Sul' },
];

export const MOCK_DIOCESES: Diocese[] = [
    // Amostra das 219
    { id: 'd_macapa', name: 'Diocese de Macapá', archdioceseId: 'a_belem', bishopId: 'c_b1' },
    { id: 'd_roraima', name: 'Diocese de Roraima', archdioceseId: 'a_manaus', bishopId: 'c_b2' },
    { id: 'd_ilheus', name: 'Diocese de Ilhéus', archdioceseId: 'a_salvador', bishopId: 'c_b3' },
    { id: 'd_caruaru', name: 'Diocese de Caruaru', archdioceseId: 'a_olinda', bishopId: 'c_b4' },
    { id: 'd_anapolis', name: 'Diocese de Anápolis', archdioceseId: 'a_brasilia', bishopId: 'c_b5' },
    { id: 'd_santo_amaro', name: 'Diocese de Santo Amaro', archdioceseId: 'a_sp', bishopId: 'c_b6' },
    { id: 'd_bauru', name: 'Diocese de Bauru', archdioceseId: 'a_botucatu', bishopId: 'c_b7' },
    { id: 'd_nova_iguacu', name: 'Diocese de Nova Iguaçu', archdioceseId: 'a_rj', bishopId: 'c_b8' },
    { id: 'd_caxias', name: 'Diocese de Caxias do Sul', archdioceseId: 'a_poa', bishopId: 'c_b9' },
];

export const MOCK_CLERGY: Cleric[] = [
    { id: 'c_padre_paulo', name: 'Paulo Ricardo', title: 'Pe.', role: 'Padre', dioceseId: 'd_sp', parishId: 'l_sp_catedral', avatar: 'https://picsum.photos/100/100?random=1', bio: 'Sacerdote diocesano.', ordinationDate: '2005-06-14', birthday: '11-07' },
    { id: 'c_bispo_sp', name: 'Odilo Scherer', title: 'Cardeal', role: 'Cardeal', dioceseId: 'd_sp', avatar: 'https://picsum.photos/100/100?random=2', bio: 'Arcebispo de São Paulo.' },
];

export const MOCK_CHURCH_LOCATIONS: ChurchLocation[] = [
    { id: 'l_sp_catedral', name: 'Catedral da Sé', type: 'Catedral', dioceseId: 'd_sp', address: 'Praça da Sé, São Paulo - SP', city: 'São Paulo', state: 'SP', patronSaint: 'Nossa Senhora da Assunção', image: 'https://picsum.photos/800/600?random=10', lat: -23.5512, lng: -46.6342, massSchedule: [{ day: 'Domingo', times: ['9h', '11h', '17h'] }] },
];

export const MOCK_EVENTS: Event[] = [
    { id: 'e1', title: 'Missa Solene', type: 'Missa', locationId: 'l_sp_catedral', startTime: new Date().toISOString(), celebrantId: 'c_bispo_sp', image: 'https://picsum.photos/800/400?random=20', description: 'Missa na Catedral.', isRecurring: false, isBannerFeatured: false, status: 'approved' },
];

export const MOCK_BANNERS: Banner[] = [
    { id: 'b2', type: 'manual', title: 'Quem Como Deus', subtitle: 'A Igreja no Brasil em um só lugar.', imageUrl: 'https://picsum.photos/1200/400?random=30', ctaText: 'Explorar' },
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
    { id: 'post1', title: 'A Malha Eclesiástica', excerpt: 'Entenda as 219 dioceses do Brasil.', imageUrl: 'https://picsum.photos/400/300?random=40', date: '2024-01-01T10:00:00Z', author: 'Redação', category: 'Formação', isFeatured: true },
];

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

export const MOCK_DAILY_LITURGIES: DailyLiturgy[] = [
    { date: formatDate(today), season: 'Tempo Comum', liturgical_color: 'Verde', first_reading: { reference: 'Ef 4,1', text: 'Leitura...' }, psalm: { reference: 'Sl 23', response: 'O Senhor é pastor', text: 'Nada falta' }, second_reading: null, gospel: { reference: 'Lc 1', acclamation: 'Aleluia', text: 'Evangelho' }, reflection: 'Reflexão' },
];

export const MOCK_SAINTS_OF_THE_DAY: SaintOfDay[] = [
    { date: formatDate(today), saints: [{ id: 'sao-miguel', name: 'São Miguel Arcanjo', imageUrls: ['https://picsum.photos/600/800?random=50'], bio: 'Defensor.', prayer: 'São Miguel...', quote: 'Quem como Deus?' }] },
];