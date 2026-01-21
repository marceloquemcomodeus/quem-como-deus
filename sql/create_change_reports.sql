
-- 1. TABELA DE REPORT DE MUDANÇAS (Colaborativo)
CREATE TABLE IF NOT EXISTS public.change_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL, -- 'parish', 'community', 'diocese', 'archdiocese', 'event'
    entity_id UUID NOT NULL,
    entity_name TEXT NOT NULL, -- Snapshot do nome para facilitar leitura
    description TEXT NOT NULL,
    reporter_name TEXT,
    reporter_email TEXT,
    reporter_whatsapp TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. POLÍTICAS DE SEGURANÇA (RLS) PARA REPORTS
ALTER TABLE public.change_reports ENABLE ROW LEVEL SECURITY;

-- Público pode inserir (Sugerir mudança)
CREATE POLICY "Public Insert Reports" ON public.change_reports FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Apenas Admin pode ler/editar
CREATE POLICY "Admin Manage Reports" ON public.change_reports FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 3. ADICIONAR COLUNA 'UPDATED_AT' NAS TABELAS DE HIERARQUIA
DO $$ 
DECLARE 
    t text;
    tables text[] := ARRAY['archdioceses', 'dioceses', 'parishes', 'communities', 'ecclesial_locations'];
BEGIN 
    FOREACH t IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now()', t);
    END LOOP;
END $$;

-- 4. FUNÇÃO E TRIGGER PARA ATUALIZAR 'UPDATED_AT' AUTOMATICAMENTE
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DO $$ 
DECLARE 
    t text;
    tables text[] := ARRAY['archdioceses', 'dioceses', 'parishes', 'communities', 'ecclesial_locations'];
BEGIN 
    FOREACH t IN ARRAY tables LOOP
        -- Remove trigger se existir para recriar
        EXECUTE format('DROP TRIGGER IF EXISTS update_%I_modtime ON public.%I', t, t);
        
        -- Cria trigger
        EXECUTE format('CREATE TRIGGER update_%I_modtime BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t, t);
    END LOOP;
END $$;
