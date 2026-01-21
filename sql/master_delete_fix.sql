
-- =====================================================================
-- SCRIPT MESTRE DE LIBERAÇÃO DE EXCLUSÃO E INTEGRIDADE
-- QUEM COMO DEUS - PORTAL ADMINISTRATIVO
-- =====================================================================

-- 1. DESABILITAR RLS TEMPORARIAMENTE PARA RESET
DO $$ 
DECLARE 
    t text;
BEGIN 
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT LIKE 'spatial_ref_sys' LOOP
        EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
    END LOOP;
END $$;

-- 2. REMOVER TODAS AS POLÍTICAS EXISTENTES (LIMPEZA TOTAL)
DO $$ 
DECLARE 
    t text;
    p text;
BEGIN 
    FOR t, p IN SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    END LOOP;
END $$;

-- 3. CONFIGURAR INTEGRIDADE REFERENCIAL (ON DELETE CASCADE)
-- Isso evita o erro "violates foreign key constraint" ao apagar paróquias ou dioceses.

-- Eventos vinculados a Locais
ALTER TABLE IF EXISTS public.events DROP CONSTRAINT IF EXISTS events_location_id_fkey,
ADD CONSTRAINT events_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;

-- Comunidades vinculadas a Paróquias
ALTER TABLE IF EXISTS public.church_locations DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey,
ADD CONSTRAINT church_locations_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;

-- Locais vinculados a Dioceses
ALTER TABLE IF EXISTS public.church_locations DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey,
ADD CONSTRAINT church_locations_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;

-- Clero vinculado a Locais (SET NULL para não apagar o padre)
ALTER TABLE IF EXISTS public.clergy DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey,
ADD CONSTRAINT clergy_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE SET NULL;

-- Dioceses vinculadas a Arquidioceses
ALTER TABLE IF EXISTS public.dioceses DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey,
ADD CONSTRAINT dioceses_archdiocese_id_fkey FOREIGN KEY (archdiocese_id) REFERENCES public.archdioceses(id) ON DELETE CASCADE;

-- Santos do Dia (Tabela de Junção)
ALTER TABLE IF EXISTS public.saints_of_the_day_joint DROP CONSTRAINT IF EXISTS saints_of_the_day_joint_saint_profiles_id_fkey,
ADD CONSTRAINT saints_of_the_day_joint_saint_profiles_id_fkey FOREIGN KEY (saint_profiles_id) REFERENCES public.saint_profiles(id) ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.saints_of_the_day_joint DROP CONSTRAINT IF EXISTS saints_of_the_day_joint_saints_of_the_day_id_fkey,
ADD CONSTRAINT saints_of_the_day_joint_saints_of_the_day_id_fkey FOREIGN KEY (saints_of_the_day_id) REFERENCES public.saints_of_the_day(id) ON DELETE CASCADE;

-- 4. RE-HABILITAR RLS E CRIAR POLÍTICAS DE ACESSO TOTAL
DO $$ 
DECLARE 
    t text;
    app_tables text[] := ARRAY[
        'archdioceses', 'dioceses', 'church_locations', 'clergy', 
        'events', 'blog_posts', 'banners', 'daily_liturgies', 
        'saint_profiles', 'saints_of_the_day', 'saints_of_the_day_joint', 'profiles', 'static_pages'
    ];
BEGIN 
    FOREACH t IN ARRAY app_tables LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
        
        -- Admin: Permissão total (CRUD) para usuários logados
        EXECUTE format('CREATE POLICY "Admin All Access" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
        
        -- Público: Leitura anônima
        EXECUTE format('CREATE POLICY "Public Select Access" ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
    END LOOP;
END $$;

-- 5. PERMISSÕES EXPECÍFICAS PARA SUGESTÕES (Público pode inserir mas não apagar)
CREATE POLICY "Public Insert Location" ON public.church_locations FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Public Insert Event" ON public.events FOR INSERT TO anon WITH CHECK (status = 'pending');

-- 6. GARANTIR QUE USUÁRIO AUTENTICADO TEM ROLE 'authenticated'
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
