-- 1. Habilitar exclusão em cascata para evitar erros de registros vinculados
-- Isso permite deletar uma paróquia e seus eventos sumirem automaticamente.

-- De Dioceses para Arquidioceses
ALTER TABLE public.dioceses 
DROP CONSTRAINT IF EXISTS dioceses_archdiocese_id_fkey,
ADD CONSTRAINT dioceses_archdiocese_id_fkey 
    FOREIGN KEY (archdiocese_id) 
    REFERENCES public.archdioceses(id) 
    ON DELETE CASCADE;

-- De Locais para Dioceses
ALTER TABLE public.church_locations 
DROP CONSTRAINT IF EXISTS church_locations_diocese_id_fkey,
ADD CONSTRAINT church_locations_diocese_id_fkey 
    FOREIGN KEY (diocese_id) 
    REFERENCES public.dioceses(id) 
    ON DELETE CASCADE;

-- De Locais para Paróquia Mãe (Comunidades)
ALTER TABLE public.church_locations 
DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey,
ADD CONSTRAINT church_locations_parish_id_fkey 
    FOREIGN KEY (parish_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE CASCADE;

-- De Eventos para Locais
ALTER TABLE public.events 
DROP CONSTRAINT IF EXISTS events_location_id_fkey,
ADD CONSTRAINT events_location_id_fkey 
    FOREIGN KEY (location_id) 
    REFERENCES public.church_locations(id) 
    ON DELETE CASCADE;

-- De Clero para Dioceses
ALTER TABLE public.clergy 
DROP CONSTRAINT IF EXISTS clergy_diocese_id_fkey,
ADD CONSTRAINT clergy_diocese_id_fkey 
    FOREIGN KEY (diocese_id) 
    REFERENCES public.dioceses(id) 
    ON DELETE CASCADE;

-- 2. Garantir permissões de DELETE para usuários autenticados (Admin)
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
        EXECUTE format('DROP POLICY IF EXISTS "Admin delete access %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Admin delete access %I" ON public.%I FOR DELETE TO authenticated USING (true)', t, t);
    END LOOP;
END $$;