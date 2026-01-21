-- Garante que se uma paróquia for excluída, o vínculo do padre com ela seja removido (SET NULL)
-- em vez de impedir a exclusão da paróquia.

ALTER TABLE public.clergy 
DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey,
ADD CONSTRAINT clergy_parish_id_fkey 
    FOREIGN KEY (parish_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE SET NULL;

-- Garante que o administrador tenha permissão irrestrita de DELETE em todas as tabelas
DO $$ 
DECLARE 
    t text;
BEGIN 
    FOR t IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'public'
        AND tablename NOT LIKE 'spatial_ref_sys' -- Ignora tabelas do sistema PostGIS
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Admin full access %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Admin full access %I" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t, t);
    END LOOP;
END $$;
