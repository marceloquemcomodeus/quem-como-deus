-- =====================================================================
-- CONFIGURAÇÃO DE SEGURANÇA (RLS) - QUEM COMO DEUS
-- OBJETIVO: Resetar e configurar políticas para permitir sugestões
-- =====================================================================

-- 1. Habilitar RLS em todas as tabelas
ALTER TABLE IF EXISTS church_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS events ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS archdioceses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS dioceses ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS clergy ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS daily_liturgies ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS saint_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS saints_of_the_day ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS saints_of_the_day_joint ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS profiles ENABLE ROW LEVEL SECURITY;

-- 2. LIMPEZA DE POLÍTICAS EXISTENTES (Evita erro 42710)
DO $$ 
DECLARE 
    t text;
    p text;
BEGIN 
    FOR t, p IN 
        SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', p, t);
    END LOOP;
END $$;

-- 3. POLÍTICAS DE LEITURA PÚBLICA
CREATE POLICY "Leitura pública church_locations" ON church_locations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública events" ON events FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública archdioceses" ON archdioceses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública dioceses" ON dioceses FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública clergy" ON clergy FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública blog_posts" ON blog_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública banners" ON banners FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública daily_liturgies" ON daily_liturgies FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública saint_profiles" ON saint_profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública saints_of_the_day" ON saints_of_the_day FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública saints_of_the_day_joint" ON saints_of_the_day_joint FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública profiles" ON profiles FOR SELECT TO anon, authenticated USING (true);

-- 4. POLÍTICAS DE INSERÇÃO PÚBLICA (Sugestões com status pending)
CREATE POLICY "Public anonymous insert church_locations" 
ON public.church_locations 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (status = 'pending');

CREATE POLICY "Public anonymous insert events" 
ON public.events 
FOR INSERT 
TO anon, authenticated 
WITH CHECK (status = 'pending');

-- 5. ACESSO TOTAL PARA ADMINISTRADORES AUTENTICADOS
CREATE POLICY "Admin access church_locations" ON public.church_locations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access events" ON public.events FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access archdioceses" ON public.archdioceses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access dioceses" ON public.dioceses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access clergy" ON public.clergy FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access blog_posts" ON public.blog_posts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access banners" ON public.banners FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access daily_liturgies" ON public.daily_liturgies FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin access saint_profiles" ON public.saint_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);