SELECT m.nome, e.lote, e.validade_lote, e.quantidade
FROM Estoque e
JOIN Medicamentos m ON m.codigo = e.codigo_medicamento
WHERE e.validade_lote <= CURDATE() + INTERVAL 30 DAY;

SELECT m.nome, SUM(iv.quantidade) AS total_vendido
FROM Itens_Venda iv
JOIN Medicamentos m ON m.codigo = iv.codigo_medicamento
GROUP BY m.nome
ORDER BY total_vendido DESC
LIMIT 10;

SELECT c.nome, SUM(iv.quantidade) AS qtd_controlados
FROM Vendas v
JOIN Clientes c ON c.cpf = v.cpf_cliente
JOIN Itens_Venda iv ON iv.id_venda = v.id
JOIN Medicamentos m ON m.codigo = iv.codigo_medicamento
WHERE m.tipo = 'controlado'
GROUP BY c.nome
ORDER BY qtd_controlados DESC;

SELECT DATE(v.data) AS dia, SUM(v.valor_total) AS total
FROM Vendas v
GROUP BY dia
ORDER BY dia;

SELECT DATE_FORMAT(v.data, '%Y-%m') AS mes, SUM(v.valor_total) AS total
FROM Vendas v
GROUP BY mes
ORDER BY mes;

SELECT p.forma, SUM(v.valor_total) AS total
FROM Pagamentos p
JOIN Vendas v ON v.id = p.id_venda
GROUP BY p.forma;

SELECT m.nome, e.lote, e.quantidade
FROM Estoque e
JOIN Medicamentos m ON m.codigo = e.codigo_medicamento
WHERE e.quantidade < 10;

SELECT med.nome, COUNT(r.id) AS qtd_receitas
FROM Receitas_Medicas r
JOIN Medicos med ON med.crm = r.crm_medico
GROUP BY med.nome
ORDER BY qtd_receitas DESC;

SELECT f.nome, SUM(v.valor_total) AS total_vendas
FROM Vendas v
JOIN Funcionarios f ON f.matricula = v.matricula_atendente
GROUP BY f.nome
ORDER BY total_vendas DESC;

SELECT f.razao_social, SUM(iv.quantidade * iv.valor_unitario) AS total_vendido
FROM Fornecedores f
JOIN Medicamentos m ON m.codigo = m.codigo 
JOIN Itens_Venda iv ON iv.codigo_medicamento = m.codigo
JOIN Vendas v ON v.id = iv.id_venda
GROUP BY f.razao_social;

SELECT c.nome, SUM(v.valor_total) AS total_gasto
FROM Vendas v
JOIN Clientes c ON c.cpf = v.cpf_cliente
GROUP BY c.nome
HAVING total_gasto > 1000
ORDER BY total_gasto DESC;

SELECT AVG(qtd) AS media_medicamentos
FROM (
    SELECT COUNT(r.medicamento) AS qtd
    FROM Receitas_Medicas r
    GROUP BY r.id
) sub;

SELECT c.nome, MIN(r.data_emissao) AS primeira, MAX(r.data_emissao) AS ultima
FROM Receitas_Medicas r
JOIN Clientes c ON c.cpf = r.cpf_cliente
GROUP BY c.nome;

SELECT c.nome, AVG(v.valor_total) AS valor_medio
FROM Vendas v
JOIN Clientes c ON c.cpf = v.cpf_cliente
GROUP BY c.nome;

SELECT DISTINCT c.nome
FROM Clientes c
JOIN Vendas v ON v.cpf_cliente = c.cpf
WHERE v.data >= CURDATE() - INTERVAL 30 DAY;

SELECT c.nome
FROM Clientes c
WHERE c.cpf NOT IN (
    SELECT v.cpf_cliente
    FROM Vendas v
    WHERE v.data >= CURDATE() - INTERVAL 30 DAY
);

SELECT m.tipo, m.nome, SUM(iv.quantidade) AS qtd_vendida
FROM Itens_Venda iv
JOIN Medicamentos m ON m.codigo = iv.codigo_medicamento
GROUP BY m.tipo, m.nome
ORDER BY m.tipo, qtd_vendida DESC;

SELECT f.razao_social, COUNT(m.codigo) AS qtd_medicamentos
FROM Fornecedores f
JOIN Medicamentos m ON m.codigo = m.codigo
GROUP BY f.razao_social
ORDER BY qtd_medicamentos DESC;

SELECT origem_venda, AVG(valor_total) AS receita_media
FROM Vendas
GROUP BY origem_venda;

SELECT m.nome, e.lote, e.quantidade, e.validade_lote, e.data_entrada
FROM Estoque e
JOIN Medicamentos m ON m.codigo = e.codigo_medicamento
ORDER BY m.nome;
