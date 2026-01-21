-- Adiciona a coluna de telefone convencional
ALTER TABLE public.church_locations 
ADD COLUMN IF NOT EXISTS phone TEXT;

-- Remove a coluna is_whatsapp que não será mais necessária com campos separados
ALTER TABLE public.church_locations 
DROP COLUMN IF EXISTS is_whatsapp;

COMMENT ON COLUMN public.church_locations.phone IS 'Telefone de contato convencional para chamadas de voz';
COMMENT ON COLUMN public.church_locations.whatsapp IS 'Número exclusivo para chat de WhatsApp';
