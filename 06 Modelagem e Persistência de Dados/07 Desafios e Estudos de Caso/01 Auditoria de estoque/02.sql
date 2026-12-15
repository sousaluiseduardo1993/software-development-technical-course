START TRANSACTION;

UPDATE produtos
SET estoque = estoque - 3
WHERE id = 1;

INSERT INTO auditoria_estoque (produto_id, quantidade_alterada, tipo_operacao, usuario_id)
VALUES (1, -3, 'Saída', 1);

COMMIT;
