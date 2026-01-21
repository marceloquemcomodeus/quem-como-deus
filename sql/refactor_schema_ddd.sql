
-- =====================================================================
-- REARQUITETURA DDD - QUEM COMO DEUS v2.1 (CORREÇÃO IDEMPOTÊNCIA)
-- =====================================================================

-- 1. SALVAGUARDA (Renomear tabelas antigas se existirem)
-- Verifica se a tabela existe antes de tentar renomear
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'church_locations') THEN
        ALTER TABLE public.church_locations RENAME TO church_locations_legacy;
    END IF;
END $$;

-- 2. LIMPEZA PREVENTIVA (Evita erro "relation already exists")
-- Remove as tabelas novas caso tenham sido criadas parcialmente
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.communities CASCADE;
DROP TABLE IF EXISTS public.ecclesial_locations CASCADE;
DROP TABLE IF EXISTS public.parishes CASCADE;

-- 3. ENTIDADES ADMINISTRATIVAS (Já existentes, apenas garantindo schema)
CREATE TABLE IF NOT EXISTS public.archdioceses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    region TEXT, 
    state TEXT,
    bio TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    image_url TEXT,
    facebook TEXT,
    instagram TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dioceses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    archdiocese_id UUID REFERENCES public.archdioceses(id) ON DELETE CASCADE,
    bishop_id UUID,
    bio TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    image_url TEXT,
    facebook TEXT,
    instagram TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. ENTIDADES LOCAIS (NOVAS)

-- PARÓQUIAS
CREATE TABLE public.parishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    diocese_id UUID NOT NULL REFERENCES public.dioceses(id) ON DELETE CASCADE,
    patron_saint TEXT,
    founding_date DATE,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    neighborhood TEXT,
    zip_code TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    place_id TEXT,
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    website TEXT,
    facebook TEXT,
    instagram TEXT,
    image_url TEXT,
    description TEXT,
    mass_schedule JSONB DEFAULT '[]'::jsonb,
    confession_schedule JSONB DEFAULT '[]'::jsonb,
    office_hours JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- COMUNIDADES
CREATE TABLE public.communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    parish_id UUID NOT NULL REFERENCES public.parishes(id) ON DELETE CASCADE,
    patron_saint TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    neighborhood TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    place_id TEXT,
    phone TEXT, 
    whatsapp TEXT,
    image_url TEXT,
    description TEXT,
    mass_schedule JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- LOCAIS ECLESIAIS
CREATE TABLE public.ecclesial_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    diocese_id UUID NOT NULL REFERENCES public.dioceses(id) ON DELETE CASCADE,
    address TEXT,
    city TEXT,
    state TEXT,
    lat DOUBLE PRECISION,
    lng DOUBLE PRECISION,
    place_id TEXT,
    phone TEXT,
    website TEXT,
    image_url TEXT,
    description TEXT,
    mass_schedule JSONB DEFAULT '[]'::jsonb,
    confession_schedule JSONB DEFAULT '[]'::jsonb,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- EVENTOS
CREATE TABLE public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    is_recurring BOOLEAN DEFAULT false,
    frequency TEXT,
    day_of_week INTEGER,
    parish_id UUID REFERENCES public.parishes(id) ON DELETE CASCADE,
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
    ecclesial_location_id UUID REFERENCES public.ecclesial_locations(id) ON DELETE CASCADE,
    celebrant_id UUID REFERENCES public.clergy(id) ON DELETE SET NULL,
    is_banner_featured BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT check_event_location CHECK (
        (parish_id IS NOT NULL AND community_id IS NULL AND ecclesial_location_id IS NULL) OR
        (parish_id IS NULL AND community_id IS NOT NULL AND ecclesial_location_id IS NULL) OR
        (parish_id IS NULL AND community_id IS NULL AND ecclesial_location_id IS NOT NULL)
    ),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. ÍNDICES E PERFORMANCE
CREATE INDEX idx_parishes_diocese ON public.parishes(diocese_id);
CREATE INDEX idx_communities_parish ON public.communities(parish_id);
CREATE INDEX idx_ecclesial_diocese ON public.ecclesial_locations(diocese_id);
CREATE INDEX idx_events_dates ON public.events(start_time);
CREATE INDEX idx_parishes_city ON public.parishes(city);

-- 6. POLÍTICAS DE SEGURANÇA (RLS)
ALTER TABLE public.parishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ecclesial_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Leitura Pública
CREATE POLICY "Public Read Parishes" ON public.parishes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Communities" ON public.communities FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Ecclesial" ON public.ecclesial_locations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public Read Events" ON public.events FOR SELECT TO anon, authenticated USING (true);

-- Admin Total (Autenticado)
CREATE POLICY "Admin Parishes" ON public.parishes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin Communities" ON public.communities FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin Ecclesial" ON public.ecclesial_locations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin Events" ON public.events FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Inserção Pública (Sugestões)
CREATE POLICY "Public Suggest Parish" ON public.parishes FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Public Suggest Community" ON public.communities FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Public Suggest Event" ON public.events FOR INSERT TO anon WITH CHECK (status = 'pending');
