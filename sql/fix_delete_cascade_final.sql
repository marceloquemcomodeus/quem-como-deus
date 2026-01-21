-- 1. Remover restrições antigas e recriar com CASCADE para permitir exclusão sem erros de vínculo
-- Isso garante que ao deletar uma paróquia, eventos e vínculos sumam ou se limpem automaticamente.

-- Eventos vinculados a Locais
ALTER TABLE IF EXISTS public.events 
DROP CONSTRAINT IF EXISTS events_location_id_fkey,
ADD CONSTRAINT events_location_id_fkey 
    FOREIGN KEY (location_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE CASCADE;

-- Clero vinculado a Locais (Padre da paróquia)
-- Aqui usamos SET NULL para não deletar o padre, apenas desvinculá-lo do local deletado
ALTER TABLE IF EXISTS public.clergy 
DROP CONSTRAINT IF EXISTS clergy_parish_id_fkey,
ADD CONSTRAINT clergy_parish_id_fkey 
    FOREIGN KEY (parish_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE SET NULL;

-- Locais vinculados a Dioceses
ALTER TABLE IF EXISTS public.church_locations 
DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey,
ADD CONSTRAINT church_locations_diocese_id_fkey 
    FOREIGN KEY (diocese_id) 
    REFERENCES public.dioceses(id) 
    ON DELETE CASCADE;

-- Locais vinculados a outros Locais (Comunidades vinculadas a Paróquias)
ALTER TABLE IF EXISTS public.church_locations 
DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey,
ADD CONSTRAINT church_locations_parish_id_fkey 
    FOREIGN KEY (parish_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE CASCADE;

-- Dioceses vinculadas a Arquidioceses
ALTER TABLE IF EXISTS public.dioceses 
DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey,
ADD CONSTRAINT dioceses_archdiocese_id_fkey 
    FOREIGN KEY (archdiocese_id) 
    REFERENCES public.archdioceses(id) 
    ON DELETE CASCADE;

-- 2. Reforçar políticas de DELETE para usuários autenticados (Admin)
-- Removemos qualquer política anterior e garantimos permissão ALL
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
        EXECUTE format('DROP POLICY IF EXISTS "Admin full access %I" ON public.%I', t, t);
        EXECUTE format('DROP POLICY IF EXISTS "Master Admin Access" ON public.%I', t);
        EXECUTE format('CREATE POLICY "Admin full access %I" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t, t);
    END LOOP;
END $$;