-- Adiciona a coluna is_whatsapp à tabela de localizações
ALTER TABLE public.church_locations 
ADD COLUMN IF NOT EXISTS is_whatsapp BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.church_locations.is_whatsapp IS 'Indica se o número em "whatsapp" deve ser tratado como link de chat ou telefone comum';
