-- Adicionando colunas de conteúdo para Arquidioceses
ALTER TABLE archdioceses 
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS curia_hours TEXT;

-- Adicionando colunas de conteúdo para Dioceses
ALTER TABLE dioceses 
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS phone TEXT,
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS curia_hours TEXT;

-- Comentários para documentação
COMMENT ON COLUMN archdioceses.bio IS 'História e descrição da Província Eclesiástica';
COMMENT ON COLUMN dioceses.address IS 'Endereço da Cúria Diocesana';
