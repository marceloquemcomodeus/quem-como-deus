-- 1. LISTA DE TABELAS DA APLICAÇÃO (Para evitar tocar em spatial_ref_sys e outras do sistema)
DO $$ 
DECLARE 
    t text;
    app_tables text[] := ARRAY[
        'archdioceses', 'dioceses', 'church_locations', 'clergy', 
        'events', 'blog_posts', 'banners', 'daily_liturgies', 
        'saint_profiles', 'saints_of_the_day', 'saints_of_the_day_joint', 'profiles'
    ];
BEGIN 
    -- Limpeza de Políticas Anteriores e Habilitação de RLS
    FOREACH t IN ARRAY app_tables
    LOOP
        -- Desabilita temporariamente para limpar
        EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
        
        -- Remove todas as políticas existentes nessa tabela
        EXECUTE (
            SELECT string_agg(format('DROP POLICY IF EXISTS %I ON public.%I', policyname, tablename), '; ')
            FROM pg_policies 
            WHERE schemaname = 'public' AND tablename = t
        );

        -- Re-habilita RLS
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);

        -- Cria Política Mestra para Administradores (Autenticados)
        EXECUTE format('CREATE POLICY "Admin Full Access" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);

        -- Cria Política de Leitura para Público (Anônimos)
        EXECUTE format('CREATE POLICY "Public Read Access" ON public.%I FOR SELECT TO anon USING (true)', t);
    END LOOP;
END $$;

-- 2. POLÍTICAS ADICIONAIS PARA SUGESTÕES ANÔNIMAS
CREATE POLICY "Allow Public Suggestions" ON public.church_locations FOR INSERT TO anon WITH CHECK (status = 'pending');
CREATE POLICY "Allow Public Event Suggestions" ON public.events FOR INSERT TO anon WITH CHECK (status = 'pending');

-- 3. INTEGRIDADE REFERENCIAL (CASCADE DELETE)
-- Garante que deletar um local não cause erro de chave estrangeira
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_location_id_fkey, 
ADD CONSTRAINT events_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;

ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey, 
ADD CONSTRAINT church_locations_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE CASCADE;

ALTER TABLE public.clergy DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey, 
ADD CONSTRAINT clergy_parish_id_fkey FOREIGN KEY (parish_id) REFERENCES public.church_locations(id) ON DELETE SET NULL;

ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey, 
ADD CONSTRAINT church_locations_diocese_id_fkey FOREIGN KEY (diocese_id) REFERENCES public.dioceses(id) ON DELETE CASCADE;

ALTER TABLE public.dioceses DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey, 
ADD CONSTRAINT dioceses_archdiocese_id_fkey FOREIGN KEY (archdiocese_id) REFERENCES public.archdioceses(id) ON DELETE CASCADE;
