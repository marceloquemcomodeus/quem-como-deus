-- Adiciona a coluna para armazenar o ID único do Google Maps
ALTER TABLE public.church_locations 
ADD COLUMN IF NOT EXISTS place_id TEXT;

COMMENT ON COLUMN public.church_locations.place_id IS 'ID oficial do local no Google Maps para abertura precisa do GPS';