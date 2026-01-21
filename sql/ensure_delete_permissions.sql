-- Script focado apenas nas tabelas da nossa aplicação para evitar erros de permissão de sistema
DO $$ 
DECLARE 
    t text;
    app_tables text[] := ARRAY[
        'archdioceses', 
        'dioceses', 
        'church_locations', 
        'clergy', 
        'events', 
        'blog_posts', 
        'banners', 
        'daily_liturgies', 
        'saint_profiles', 
        'saints_of_the_day', 
        'saints_of_the_day_joint', 
        'profiles'
    ];
BEGIN 
    FOREACH t IN ARRAY app_tables
    LOOP
        -- Remove políticas antigas que podem estar conflitando
        EXECUTE format('DROP POLICY IF EXISTS "Admin access %I" ON public.%I', t, t);
        
        -- Cria política de acesso total (SELECT, INSERT, UPDATE, DELETE) para usuários autenticados
        -- Nota: Isso assume que o acesso ao painel admin já exige autenticação via Supabase Auth
        EXECUTE format('CREATE POLICY "Admin access %I" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t, t);
        
        -- Garante que o RLS está ativo
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END LOOP;
END $$;