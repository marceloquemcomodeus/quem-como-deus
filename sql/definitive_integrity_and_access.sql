-- 1. DESABILITAR RLS TEMPORARIAMENTE PARA LIMPEZA (Garante que as políticas não entrem em conflito)
DO $$ 
DECLARE 
    t text;
BEGIN 
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
        EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
    END LOOP;
END $$;

-- 2. REMOVER TODAS AS POLÍTICAS EXISTENTES
DO $$ 
DECLARE 
    t text;
    p text;
BEGIN 
    FOR t, p IN SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    END LOOP;
END $$;

-- 3. RE-HABILITAR RLS E CRIAR POLÍTICA DE "SUPER ADMIN" PARA AUTENTICADOS
DO $$ 
DECLARE 
    t text;
    app_tables text[] := ARRAY[
        'archdioceses', 'dioceses', 'church_locations', 'clergy', 
        'events', 'blog_posts', 'banners', 'daily_liturgies', 
        'saint_profiles', 'saints_of_the_day', 'saints_of_the_day_joint', 'profiles'
    ];
BEGIN 
    FOREACH t IN ARRAY app_tables LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
        -- Admin: Faz tudo
        EXECUTE format('CREATE POLICY "Admin Master" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
        -- Público: Apenas lê
        EXECUTE format('CREATE POLICY "Public Read" ON public.%I FOR SELECT TO anon USING (true)', t);
    END LOOP;
END $$;

-- 4. POLÍTICAS DE SUGESTÃO (INSERT) PARA ANÔNIMOS
CREATE POLICY "Public Parish Sugestion" ON public.church_locations FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Public Event Sugestion" ON public.events FOR INSERT TO anon WITH CHECK (status = 'pending');

-- 5. FORÇAR CASCATAS DE EXCLUSÃO (Garante integridade e evita erros de FK no DELETE)
ALTER TABLE public.dioceses DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey, ADD CONSTRAINT dioceses_archdiocese_id_fkey FOREIGN KEY (archdiocese_id) REFERENCES public.archdioceses(id) ON DELETE CASCADE;
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey, ADD CONSTRAINT church_locations_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey, ADD CONSTRAINT church_locations_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_location_id_fkey, ADD CONSTRAINT events_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;
ALTER TABLE public.clergy DROP CONSTRAINT IF EXISTS clergy_diocese_id_fkey, ADD CONSTRAINT clergy_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;
ALTER TABLE public.clergy DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey, ADD CONSTRAINT clergy_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE SET NULL;
