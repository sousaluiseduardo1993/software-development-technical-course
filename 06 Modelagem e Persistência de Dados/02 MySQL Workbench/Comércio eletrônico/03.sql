START TRANSACTION;

INSERT INTO pedidos (id, usuario_id, data_pedido, status, total)
VALUES (31, 1, NOW(), 'Pago', 360.00);

SELECT * FROM pedidos;

SET @novo_pedido_id = LAST_INSERT_ID();

INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario)
VALUES (@novo_pedido_id, 2, 2, 180.00);

SELECT * FROM itens_pedido;

UPDATE produtos
SET estoque = estoque - 2
WHERE id = 1;

COMMIT;

START TRANSACTION;

UPDATE pedidos
SET status = 'Cancelado'
WHERE id = 31;

UPDATE produtos
SET estoque = estoque + 2
WHERE id = 1;

COMMIT;

START TRANSACTION;

UPDATE produtos
SET preco = 900.00
WHERE categoria_id = 1;

SELECT nome, preco
FROM produtos
WHERE categoria_id = 1;

ROLLBACK;

SELECT nome, preco
FROM produtos
WHERE categoria_id = 1;
