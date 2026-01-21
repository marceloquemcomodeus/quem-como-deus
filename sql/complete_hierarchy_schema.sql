
-- =====================================================================
-- COMPLEMENTO DE SCHEMA - REDES SOCIAIS E CONTATO HIERÁRQUICO
-- =====================================================================

-- 1. Atualizar ARQUIDIOCESES
-- Adiciona campos de contato e identidade que faltavam
ALTER TABLE public.archdioceses 
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS facebook TEXT,
ADD COLUMN IF NOT EXISTS instagram TEXT,
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 2. Atualizar DIOCESES
-- Adiciona campos de contato, identidade e referência ao Bispo
ALTER TABLE public.dioceses 
ADD COLUMN IF NOT EXISTS email TEXT,
ADD COLUMN IF NOT EXISTS facebook TEXT,
ADD COLUMN IF NOT EXISTS instagram TEXT,
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS bishop_id UUID REFERENCES public.clergy(id) ON DELETE SET NULL;

-- 3. Comentários para documentação
COMMENT ON COLUMN public.archdioceses.email IS 'E-mail oficial da Cúria Metropolitana';
COMMENT ON COLUMN public.dioceses.bishop_id IS 'Link para o perfil do Bispo titular na tabela clergy';
