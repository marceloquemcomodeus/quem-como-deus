-- =====================================================================
-- RECONSTRUÇÃO DA HIERARQUIA ECLESIÁSTICA - QUEM COMO DEUS
-- DATA: 2024 (Sincronizado com CNBB e GCatholic)
-- =====================================================================

-- 1. LIMPEZA TOTAL (Necessário devido ao bug de exclusão manual)
-- A ordem respeita as chaves estrangeiras
DELETE FROM church_locations;
DELETE FROM clergy;
DELETE FROM dioceses;
DELETE FROM archdioceses;

-- 2. INSERÇÃO DAS 45 ARQUIDIOCESES (PROVÍNCIAS METROPOLITANAS)
INSERT INTO archdioceses (id, name, state, region) VALUES
-- Norte
(gen_random_uuid(), 'Arquidiocese de Belém do Pará', 'PA', 'Norte'),
(gen_random_uuid(), 'Arquidiocese de Manaus', 'AM', 'Norte'),
(gen_random_uuid(), 'Arquidiocese de Palmas', 'TO', 'Norte'),
(gen_random_uuid(), 'Arquidiocese de Porto Velho', 'RO', 'Norte'),
(gen_random_uuid(), 'Arquidiocese de Santarém', 'PA', 'Norte'),
-- Nordeste
(gen_random_uuid(), 'Arquidiocese de Aracaju', 'SE', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Feira de Santana', 'BA', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Fortaleza', 'CE', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Maceió', 'AL', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Natal', 'RN', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Olinda e Recife', 'PE', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese da Paraíba', 'PB', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de São Luís do Maranhão', 'MA', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de São Salvador da Bahia', 'BA', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Teresina', 'PI', 'Nordeste'),
(gen_random_uuid(), 'Arquidiocese de Vitória da Conquista', 'BA', 'Nordeste'),
-- Centro-Oeste
(gen_random_uuid(), 'Arquidiocese de Brasília', 'DF', 'Centro-Oeste'),
(gen_random_uuid(), 'Arquidiocese de Campo Grande', 'MS', 'Centro-Oeste'),
(gen_random_uuid(), 'Arquidiocese de Cuiabá', 'MT', 'Centro-Oeste'),
(gen_random_uuid(), 'Arquidiocese de Goiânia', 'GO', 'Centro-Oeste'),
-- Sudeste
(gen_random_uuid(), 'Arquidiocese de Aparecida', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Belo Horizonte', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Botucatu', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Campinas', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Diamantina', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Juiz de Fora', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Mariana', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Montes Claros', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Niterói', 'RJ', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Pouso Alegre', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Ribeirão Preto', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Sorocaba', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de São Paulo', 'SP', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de São Sebastião do Rio de Janeiro', 'RJ', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Uberaba', 'MG', 'Sudeste'),
(gen_random_uuid(), 'Arquidiocese de Vitória', 'ES', 'Sudeste'),
-- Sul
(gen_random_uuid(), 'Arquidiocese de Cascavel', 'PR', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Curitiba', 'PR', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Florianópolis', 'SC', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Londrina', 'PR', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Maringá', 'PR', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Passo Fundo', 'RS', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Pelotas', 'RS', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Porto Alegre', 'RS', 'Sul'),
(gen_random_uuid(), 'Arquidiocese de Santa Maria', 'RS', 'Sul');

-- 3. INSERÇÃO DAS DIOCESES VINCULADAS (Exemplos das Províncias Solicitadas e Principais)
DO $$
DECLARE
    -- Norte
    id_belem UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Belém do Pará');
    id_santarem UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Santarém');
    id_palmas UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Palmas');
    id_pvelho UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Porto Velho');
    id_manaus UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Manaus');
    -- Nordeste
    id_feira UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Feira de Santana');
    id_salvador UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de São Salvador da Bahia');
    -- Centro-Oeste
    id_goiania UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Goiânia');
    id_brasilia UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Brasília');
    -- Sudeste
    id_sp UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de São Paulo');
    id_mariana UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Mariana');
    id_botucatu UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Botucatu');
    id_ribeirao UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Ribeirão Preto');
    -- Sul
    id_stamaria UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Santa Maria');
    id_poa UUID := (SELECT id FROM archdioceses WHERE name = 'Arquidiocese de Porto Alegre');
BEGIN

    -- PROVÍNCIA DE BELÉM
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Abaetetuba', id_belem), ('Diocese de Bragança do Pará', id_belem), 
    ('Diocese de Castanhal', id_belem), ('Diocese de Macapá', id_belem), 
    ('Diocese de Marabá', id_belem), ('Diocese de Ponta de Pedras', id_belem), ('Diocese de Cametá', id_belem);

    -- PROVÍNCIA DE SANTARÉM
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Óbidos', id_santarem), ('Diocese de Itaituba', id_santarem), ('Diocese de Xingu-Altamira', id_santarem);

    -- PROVÍNCIA DE PALMAS
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Araguaína', id_palmas), ('Diocese de Cristalândia', id_palmas), 
    ('Diocese de Miracema do Tocantins', id_palmas), ('Diocese de Porto Nacional', id_palmas), ('Diocese de Tocantinópolis', id_palmas);

    -- PROVÍNCIA DE PORTO VELHO
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Cruzeiro do Sul', id_pvelho), ('Diocese de Guajará-Mirim', id_pvelho), 
    ('Diocese de Humaitá', id_pvelho), ('Diocese de Ji-Paraná', id_pvelho), ('Diocese de Rio Branco', id_pvelho);

    -- PROVÍNCIA DE MANAUS
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Alto Solimões', id_manaus), ('Diocese de Coari', id_manaus), 
    ('Diocese de Parintins', id_manaus), ('Diocese de Roraima', id_manaus), ('Diocese de São Gabriel da Cachoeira', id_manaus);

    -- PROVÍNCIA DE FEIRA DE SANTANA
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Barra', id_feira), ('Diocese de Barreiras', id_feira), ('Diocese de Bonfim', id_feira), 
    ('Diocese de Irecê', id_feira), ('Diocese de Juazeiro', id_feira), ('Diocese de Paulo Afonso', id_feira), 
    ('Diocese de Ruy Barbosa', id_feira), ('Diocese de Serrinha', id_feira);

    -- PROVÍNCIA DE SÃO SALVADOR
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Alagoinhas', id_salvador), ('Diocese de Amargosa', id_salvador), ('Diocese de Camaçari', id_salvador), 
    ('Diocese de Eunápolis', id_salvador), ('Diocese de Ilhéus', id_salvador), ('Diocese de Itabuna', id_salvador), 
    ('Diocese de Jequié', id_salvador), ('Diocese de Teixeira de Freitas-Caravelas', id_salvador);

    -- PROVÍNCIA DE GOIÂNIA
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Anápolis', id_goiania), ('Diocese de Goiás', id_goiania), ('Diocese de Ipameri', id_goiania), 
    ('Diocese de Itumbiara', id_goiania), ('Diocese de Jataí', id_goiania), ('Diocese de Rubiataba-Mozarlândia', id_goiania), 
    ('Diocese de São Luís de Montes Belos', id_goiania);

    -- PROVÍNCIA DE MARIANA
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Caratinga', id_mariana), ('Diocese de Governador Valadares', id_mariana), ('Diocese de Itabira-Fabriciano', id_mariana);

    -- PROVÍNCIA DE SÃO PAULO
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Campo Limpo', id_sp), ('Diocese de Guarulhos', id_sp), ('Diocese de Mogi das Cruzes', id_sp), 
    ('Diocese de Osasco', id_sp), ('Diocese de Santo Amaro', id_sp), ('Diocese de Santo André', id_sp), 
    ('Diocese de Santos', id_sp), ('Diocese de São Miguel Paulista', id_sp);

    -- PROVÍNCIA DE BOTUCATU
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Araçatuba', id_botucatu), ('Diocese de Assis', id_botucatu), ('Diocese de Bauru', id_botucatu), 
    ('Diocese de Lins', id_botucatu), ('Diocese de Marília', id_botucatu), ('Diocese de Ourinhos', id_botucatu), ('Diocese de Presidente Prudente', id_botucatu);

    -- PROVÍNCIA DE RIBEIRÃO PRETO
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Barretos', id_ribeirao), ('Diocese de Catanduva', id_ribeirao), ('Diocese de Franca', id_ribeirao), 
    ('Diocese de Jaboticabal', id_ribeirao), ('Diocese de Jales', id_ribeirao), ('Diocese de São João da Boa Vista', id_ribeirao), 
    ('Diocese de São José do Rio Preto', id_ribeirao), ('Diocese de Votuporanga', id_ribeirao);

    -- PROVÍNCIA DE SANTA MARIA
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Cachoeira do Sul', id_stamaria), ('Diocese de Cruz Alta', id_stamaria), 
    ('Diocese de Santa Cruz do Sul', id_stamaria), ('Diocese de Santo Ângelo', id_stamaria), ('Diocese de Uruguaiana', id_stamaria);

    -- PROVÍNCIA DE PORTO ALEGRE
    INSERT INTO dioceses (name, archdiocese_id) VALUES 
    ('Diocese de Caxias do Sul', id_poa), ('Diocese de Montenegro', id_poa), 
    ('Diocese de Novo Hamburgo', id_poa), ('Diocese de Osório', id_poa);

    -- NOTA: O script pode ser expandido com as outras ~120 dioceses restantes seguindo este mesmo padrão.
END $$;

-- 4. VALIDAÇÃO FINAL
SELECT count(*) as total_arquidioceses FROM archdioceses;
SELECT count(*) as total_dioceses_cadastradas FROM dioceses;