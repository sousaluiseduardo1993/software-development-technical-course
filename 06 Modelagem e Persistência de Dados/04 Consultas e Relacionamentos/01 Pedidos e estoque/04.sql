UPDATE produtos
SET preco = 900.00
WHERE categoria_id = 1;

SELECT nome, preco FROM produtos WHERE categoria_id = 1;

ROLLBACK;

SELECT nome, preco FROM produtos WHERE categoria_id = 1;
