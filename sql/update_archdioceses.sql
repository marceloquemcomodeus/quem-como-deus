-- =====================================================================
-- SCRIPT DE AJUSTE HIERÁRQUICO FINAL - QUEM COMO DEUS
-- ADIÇÃO: Arquidiocese de Botucatu (SP) - 45ª Arquidiocese do Brasil
-- =====================================================================

-- 1. Inserção Segura de Botucatu
INSERT INTO archdioceses (id, name, state, region)
SELECT gen_random_uuid(), 'Arquidiocese de Botucatu', 'SP', 'Sudeste'
WHERE NOT EXISTS (
    SELECT 1 FROM archdioceses WHERE name = 'Arquidiocese de Botucatu'
);

-- 2. Relatório de Conferência Pós-Inserção
-- O resultado esperado para o Rito Latino no Brasil é de 45 Arquidioceses Metropolitanas.
SELECT 
    region as "Região", 
    count(*) as "Total de Arquidioceses"
FROM archdioceses 
GROUP BY region 
ORDER BY region;

SELECT 
    count(*) as "Total Nacional Confirmado",
    CASE 
        WHEN count(*) = 45 THEN '✅ BASE COMPLETA (45)'
        WHEN count(*) < 45 THEN '❌ FALTAM REGISTROS'
        ELSE '⚠️ POSSÍVEL DUPLICIDADE'
    END as "Status da Auditoria"
FROM archdioceses;