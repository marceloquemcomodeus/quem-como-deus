
ALTER TABLE public.events 
ADD COLUMN IF NOT EXISTS is_banner_featured BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.events.is_banner_featured IS 'Se verdadeiro, o evento aparecerá no carrossel de banners principal da Home até a data de realização';
