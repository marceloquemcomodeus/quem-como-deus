
-- 1. Remove constraints antigas que podem estar com nomes variados (fk_church_parish ou church_locations_parish_id_fkey)
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS fk_church_parish;
ALTER TABLE public.church_locations DROP CONSTRAINT IF EXISTS church_locations_parish_id_fkey;

-- 2. Recria a constraint com o nome padrão e comportamento de cascata
ALTER TABLE public.church_locations 
ADD CONSTRAINT church_locations_parish_id_fkey 
FOREIGN KEY (parish_id) 
REFERENCES public.church_locations(id) 
ON DELETE CASCADE;

-- 3. Garante que a coluna aceite nulos (paróquias não têm paróquia_id)
ALTER TABLE public.church_locations ALTER COLUMN parish_id DROP NOT NULL;
