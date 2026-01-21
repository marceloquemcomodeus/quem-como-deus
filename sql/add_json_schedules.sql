
-- Adiciona suporte a horários estruturados via JSONB
ALTER TABLE public.church_locations 
ADD COLUMN IF NOT EXISTS mass_schedule JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS confession_schedule JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS office_hours JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.church_locations.mass_schedule IS 'Lista de horários de missas estruturada em JSON';
COMMENT ON COLUMN public.church_locations.confession_schedule IS 'Lista de horários de confissões estruturada em JSON';
COMMENT ON COLUMN public.church_locations.office_hours IS 'Lista de horários de atendimento estruturada em JSON';
