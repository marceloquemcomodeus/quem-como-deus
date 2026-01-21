-- 1. Reset total de políticas (Limpeza profunda)
DO $$ 
DECLARE 
    t text;
    p text;
BEGIN 
    FOR t, p IN 
        SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', p, t);
    END LOOP;
END $$;

-- 2. Habilitar RLS e Criar Política de Acesso Irrestrito para Admin
DO $$ 
DECLARE 
    t text;
    app_tables text[] := ARRAY[
        'archdioceses', 'dioceses', 'church_locations', 'clergy', 
        'events', 'blog_posts', 'banners', 'daily_liturgies', 
        'saint_profiles', 'saints_of_the_day', 'saints_of_the_day_joint', 'profiles'
    ];
BEGIN 
    FOREACH t IN ARRAY app_tables
    LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
        -- Política Única: Autenticados podem fazer TUDO (CRUD completo)
        EXECUTE format('CREATE POLICY "Master Admin Access" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
        -- Política de Leitura Pública: Anônimos podem ver TUDO
        EXECUTE format('CREATE POLICY "Public Read Access" ON public.%I FOR SELECT TO anon USING (true)', t);
    END LOOP;
END $$;

-- 3. Política Especial de Inserção para Usuários Anônimos (Sugestões)
CREATE POLICY "Public Suggestions" ON public.church_locations FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Public Event Suggestions" ON public.events FOR INSERT TO anon WITH CHECK (status = 'pending');

-- 4. Forçar Cascade em todas as chaves estrangeiras conhecidas (Garantia Final)
ALTER TABLE public.dioceses DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey, ADD CONSTRAINT dioceses_archdiocese_id_fkey FOREIGN KEY (archdiocese_id) REFERENCES public.archdioceses(id) ON DELETE CASCADE;
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey, ADD CONSTRAINT church_locations_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey, ADD CONSTRAINT church_locations_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_location_id_fkey, ADD CONSTRAINT events_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;
ALTER TABLE public.clergy DROP CONSTRAINT IF EXISTS clergy_diocese_id_fkey, ADD CONSTRAINT clergy_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;
ALTER TABLE public.clergy DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey, ADD CONSTRAINT clergy_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE SET NULL;
