
-- 1. REMOVE A TABELA REDUNDANTE (Quarta tabela)
DROP TABLE IF EXISTS public.saints_of_the_day_saint_profiles;

-- 2. AJUSTA A TABELA DE JUNÇÃO (Terceira tabela)
-- Garante que os nomes das colunas reflitam que elas esperam UUIDs, não strings de data.
ALTER TABLE public.saints_of_the_day_joint 
RENAME COLUMN saints_of_the_day_date TO saints_of_the_day_id;

-- 3. GARANTE INTEGRIDADE NA TABELA DE DATAS (Segunda tabela)
-- A coluna date deve ser única para evitar duplicidade de dias
ALTER TABLE public.saints_of_the_day 
ADD CONSTRAINT saints_of_the_day_date_unique UNIQUE (date);

COMMENT ON TABLE public.saint_profiles IS 'Biblioteca de perfis de santos (Conteúdo fixo)';
COMMENT ON TABLE public.saints_of_the_day IS 'Calendário mestre (Apenas datas)';
COMMENT ON TABLE public.saints_of_the_day_joint IS 'Vínculo entre Calendário e Perfis (Permite N santos por dia)';
