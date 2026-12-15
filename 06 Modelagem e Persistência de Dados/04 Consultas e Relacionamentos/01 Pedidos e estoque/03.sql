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
