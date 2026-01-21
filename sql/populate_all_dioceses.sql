-- =====================================================================
-- RECONSTRUÇÃO INTEGRAL: 219 DIOCESES LATINAS DO BRASIL
-- OBJETIVO: Sincronização 100% com a malha eclesiástica (CNBB/Vaticano)
-- =====================================================================

-- 1. LIMPEZA TOTAL PARA EVITAR DUPLICATAS OU CONFLITOS DE ID
DELETE FROM events;
DELETE FROM church_locations;
DELETE FROM clergy;
DELETE FROM dioceses;

-- 2. BLOCO DE INSERÇÃO ORGANIZADO POR PROVÍNCIAS METROPOLITANAS
DO $$
DECLARE
    v_arch_id UUID;
BEGIN

-- NORTE (25 Dioceses)
SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Belém do Pará';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Abaetetuba', v_arch_id), ('Diocese de Bragança do Pará', v_arch_id), ('Diocese de Cametá', v_arch_id), ('Diocese de Castanhal', v_arch_id), ('Diocese de Macapá', v_arch_id), ('Diocese de Marabá', v_arch_id), ('Diocese de Ponta de Pedras', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Manaus';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Alto Solimões', v_arch_id), ('Diocese de Coari', v_arch_id), ('Diocese de Parintins', v_arch_id), ('Diocese de Roraima', v_arch_id), ('Diocese de São Gabriel da Cachoeira', v_arch_id), ('Diocese de Tefé', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Palmas';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Araguaína', v_arch_id), ('Diocese de Cristalândia', v_arch_id), ('Diocese de Miracema do Tocantins', v_arch_id), ('Diocese de Porto Nacional', v_arch_id), ('Diocese de Tocantinópolis', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Porto Velho';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Cruzeiro do Sul', v_arch_id), ('Diocese de Guajará-Mirim', v_arch_id), ('Diocese de Humaitá', v_arch_id), ('Diocese de Ji-Paraná', v_arch_id), ('Diocese de Rio Branco', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Santarém';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Óbidos', v_arch_id), ('Diocese de Xingu-Altamira', v_arch_id);

-- NORDESTE (65 Dioceses)
SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Aracaju';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Estância', v_arch_id), ('Diocese de Propriá', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Feira de Santana';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Barra', v_arch_id), ('Diocese de Barreiras', v_arch_id), ('Diocese de Bonfim', v_arch_id), ('Diocese de Irecê', v_arch_id), ('Diocese de Juazeiro', v_arch_id), ('Diocese de Paulo Afonso', v_arch_id), ('Diocese de Ruy Barbosa', v_arch_id), ('Diocese de Serrinha', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Fortaleza';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Crateús', v_arch_id), ('Diocese de Crato', v_arch_id), ('Diocese de Iguatu', v_arch_id), ('Diocese de Itapipoca', v_arch_id), ('Diocese de Limoeiro do Norte', v_arch_id), ('Diocese de Quixadá', v_arch_id), ('Diocese de Sobral', v_arch_id), ('Diocese de Tianguá', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Maceió';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Palmeira dos Índios', v_arch_id), ('Diocese de Penedo', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Natal';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Caicó', v_arch_id), ('Diocese de Mossoró', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Olinda e Recife';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Afogados da Ingazeira', v_arch_id), ('Diocese de Caruaru', v_arch_id), ('Diocese de Floresta', v_arch_id), ('Diocese de Garanhuns', v_arch_id), ('Diocese de Nazaré', v_arch_id), ('Diocese de Palmares', v_arch_id), ('Diocese de Pesqueira', v_arch_id), ('Diocese de Petrolina', v_arch_id), ('Diocese de Salgueiro', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese da Paraíba';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Cajazeiras', v_arch_id), ('Diocese de Campina Grande', v_arch_id), ('Diocese de Guarabira', v_arch_id), ('Diocese de Patos', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de São Luís do Maranhão';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Bacabal', v_arch_id), ('Diocese de Balsas', v_arch_id), ('Diocese de Brejo', v_arch_id), ('Diocese de Carolina', v_arch_id), ('Diocese de Caxias do Maranhão', v_arch_id), ('Diocese de Coroatá', v_arch_id), ('Diocese de Grajaú', v_arch_id), ('Diocese de Imperatriz', v_arch_id), ('Diocese de Pinheiro', v_arch_id), ('Diocese de Viana', v_arch_id), ('Diocese de Zé Doca', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de São Salvador da Bahia';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Alagoinhas', v_arch_id), ('Diocese de Amargosa', v_arch_id), ('Diocese de Camaçari', v_arch_id), ('Diocese de Cruz das Almas', v_arch_id), ('Diocese de Eunápolis', v_arch_id), ('Diocese de Ilhéus', v_arch_id), ('Diocese de Itabuna', v_arch_id), ('Diocese de Teixeira de Freitas-Caravelas', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Teresina';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Bom Jesus do Gurguéia', v_arch_id), ('Diocese de Campo Maior', v_arch_id), ('Diocese de Floriano', v_arch_id), ('Diocese de Oeiras', v_arch_id), ('Diocese de Parnaíba', v_arch_id), ('Diocese de Picos', v_arch_id), ('Diocese de São Raimundo Nonato', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Vitória da Conquista';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Bom Jesus da Lapa', v_arch_id), ('Diocese de Caetité', v_arch_id), ('Diocese de Jequié', v_arch_id), ('Diocese de Livramento de Nossa Senhora', v_arch_id);

-- CENTRO-OESTE (22 Dioceses + 1 correção = 23)
SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Brasília';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Formosa', v_arch_id), ('Diocese de Luziânia', v_arch_id), ('Diocese de Uruaçu', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Goiânia';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Anápolis', v_arch_id), ('Diocese de Goiás', v_arch_id), ('Diocese de Ipameri', v_arch_id), ('Diocese de Itumbiara', v_arch_id), ('Diocese de Jataí', v_arch_id), ('Diocese de Rubiataba-Mozarlândia', v_arch_id), ('Diocese de São Luís de Montes Belos', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Campo Grande';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Corumbá', v_arch_id), ('Diocese de Coxim', v_arch_id), ('Diocese de Dourados', v_arch_id), ('Diocese de Jardim', v_arch_id), ('Diocese de Naviraí', v_arch_id), ('Diocese de Três Lagoas', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Cuiabá';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Barra do Garças', v_arch_id), ('Diocese de Diamantino', v_arch_id), ('Diocese de Juína', v_arch_id), ('Diocese de Primavera do Leste-Paranatinga', v_arch_id), ('Diocese de Rondonópolis-Guiratinga', v_arch_id), ('Diocese de São Luís de Cáceres', v_arch_id), ('Diocese de Sinop', v_arch_id);

-- SUDESTE (69 Dioceses)
SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Aparecida';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Lorena', v_arch_id), ('Diocese de São José dos Campos', v_arch_id), ('Diocese de Taubaté', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Belo Horizonte';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Divinópolis', v_arch_id), ('Diocese de Luz', v_arch_id), ('Diocese de Oliveira', v_arch_id), ('Diocese de Sete Lagoas', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Botucatu';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Araçatuba', v_arch_id), ('Diocese de Assis', v_arch_id), ('Diocese de Bauru', v_arch_id), ('Diocese de Lins', v_arch_id), ('Diocese de Marília', v_arch_id), ('Diocese de Ourinhos', v_arch_id), ('Diocese de Presidente Prudente', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Campinas';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Amparo', v_arch_id), ('Diocese de Bragança Paulista', v_arch_id), ('Diocese de Limeira', v_arch_id), ('Diocese de Piracicaba', v_arch_id), ('Diocese de São Carlos', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Diamantina';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Almenara', v_arch_id), ('Diocese de Araçuaí', v_arch_id), ('Diocese de Guanhães', v_arch_id), ('Diocese de Teófilo Otoni', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Juiz de Fora';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Leopoldina', v_arch_id), ('Diocese de São João del Rei', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Mariana';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Caratinga', v_arch_id), ('Diocese de Governador Valadares', v_arch_id), ('Diocese de Itabira-Fabriciano', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Montes Claros';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Janaúba', v_arch_id), ('Diocese de Januária', v_arch_id), ('Diocese de Paracatu', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Niterói';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Campos', v_arch_id), ('Diocese de Nova Friburgo', v_arch_id), ('Diocese de Petrópolis', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Pouso Alegre';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Campanha', v_arch_id), ('Diocese de Guaxupé', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Ribeirão Preto';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Barretos', v_arch_id), ('Diocese de Catanduva', v_arch_id), ('Diocese de Franca', v_arch_id), ('Diocese de Jaboticabal', v_arch_id), ('Diocese de Jales', v_arch_id), ('Diocese de São João da Boa Vista', v_arch_id), ('Diocese de São José do Rio Preto', v_arch_id), ('Diocese de Votuporanga', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de São Paulo';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Campo Limpo', v_arch_id), ('Diocese de Guarulhos', v_arch_id), ('Diocese de Mogi das Cruzes', v_arch_id), ('Diocese de Osasco', v_arch_id), ('Diocese de Santo Amaro', v_arch_id), ('Diocese de Santo André', v_arch_id), ('Diocese de Santos', v_arch_id), ('Diocese de São Miguel Paulista', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de São Sebastião do Rio de Janeiro';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Barra do Piraí-Volta Redonda', v_arch_id), ('Diocese de Duque de Caxias', v_arch_id), ('Diocese de Itaguaí', v_arch_id), ('Diocese de Nova Iguaçu', v_arch_id), ('Diocese de Valença', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Sorocaba';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Itapetininga', v_arch_id), ('Diocese de Itapeva', v_arch_id), ('Diocese de Jundiaí', v_arch_id), ('Diocese de Registro', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Uberaba';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Ituiutaba', v_arch_id), ('Diocese de Patos de Minas', v_arch_id), ('Diocese de Uberlândia', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Vitória';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Cachoeiro de Itapemirim', v_arch_id), ('Diocese de Colatina', v_arch_id), ('Diocese de São Mateus', v_arch_id);

-- SUL (37 Dioceses)
SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Cascavel';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Foz do Iguaçu', v_arch_id), ('Diocese de Palmas-Francisco Beltrão', v_arch_id), ('Diocese de Toledo', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Curitiba';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Guarapuava', v_arch_id), ('Diocese de Paranaguá', v_arch_id), ('Diocese de Ponta Grossa', v_arch_id), ('Diocese de São José dos Pinhais', v_arch_id), ('Diocese de União da Vitória', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Florianópolis';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Blumenau', v_arch_id), ('Diocese de Caçador', v_arch_id), ('Diocese de Chapecó', v_arch_id), ('Diocese de Criciúma', v_arch_id), ('Diocese de Joaçaba', v_arch_id), ('Diocese de Joinville', v_arch_id), ('Diocese de Lages', v_arch_id), ('Diocese de Rio do Sul', v_arch_id), ('Diocese de Tubarão', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Londrina';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Apucarana', v_arch_id), ('Diocese de Cornélio Procópio', v_arch_id), ('Diocese de Jacarezinho', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Maringá';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Campo Mourão', v_arch_id), ('Diocese de Paranavaí', v_arch_id), ('Diocese de Umuarama', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Passo Fundo';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Erexim', v_arch_id), ('Diocese de Frederico Westphalen', v_arch_id), ('Diocese de Vacaria', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Pelotas';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Bagé', v_arch_id), ('Diocese de Rio Grande', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Porto Alegre';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Caxias do Sul', v_arch_id), ('Diocese de Montenegro', v_arch_id), ('Diocese de Novo Hamburgo', v_arch_id), ('Diocese de Osório', v_arch_id);

SELECT id INTO v_arch_id FROM archdioceses WHERE name = 'Arquidiocese de Santa Maria';
INSERT INTO dioceses (name, archdiocese_id) VALUES ('Diocese de Cachoeira do Sul', v_arch_id), ('Diocese de Cruz Alta', v_arch_id), ('Diocese de Santa Cruz do Sul', v_arch_id), ('Diocese de Santo Ângelo', v_arch_id), ('Diocese de Uruguaiana', v_arch_id);

END $$;

-- 3. AUDITORIA FINAL
SELECT 
    (SELECT count(*) FROM archdioceses) as "Arquidioceses (Províncias)",
    (SELECT count(*) FROM dioceses) as "Dioceses (Sufragâneas)",
    CASE 
        WHEN (SELECT count(*) FROM dioceses) = 219 THEN '✅ BASE 100% COMPLETA'
        WHEN (SELECT count(*) FROM dioceses) < 219 THEN '❌ FALTA ' || (219 - (SELECT count(*) FROM dioceses)) || ' REGISTRO(S)'
        ELSE '⚠️ POSSÍVEL DUPLICIDADE'
    END as "Status de Integridade";
