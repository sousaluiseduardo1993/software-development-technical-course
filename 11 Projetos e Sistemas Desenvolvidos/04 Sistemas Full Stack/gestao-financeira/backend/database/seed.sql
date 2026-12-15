USE gestao_financeira_pessoal;

-- Senha do usuario demo: Demo@123
INSERT INTO users (nome, email, senha_hash)
VALUES ('Usuario Demo', 'demo@gestaofinanceira.com', '$2b$10$PeYPqSn09YGiG3PQNHK.yOLfPG.0G5W/H3A6HWddzOUS93tnScYIS');

SET @usuario_id = LAST_INSERT_ID();

INSERT INTO categories (nome, tipo, usuario_id)
VALUES
  ('Salario', 'receita', @usuario_id),
  ('Freelance', 'receita', @usuario_id),
  ('Alimentacao', 'despesa', @usuario_id),
  ('Transporte', 'despesa', @usuario_id),
  ('Moradia', 'despesa', @usuario_id);

INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
SELECT 'Pagamento mensal', 4200.00, 'receita', '2026-03-05', @usuario_id, id
FROM categories
WHERE usuario_id = @usuario_id AND nome = 'Salario'
LIMIT 1;

INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
SELECT 'Projeto freelance', 1300.00, 'receita', '2026-03-14', @usuario_id, id
FROM categories
WHERE usuario_id = @usuario_id AND nome = 'Freelance'
LIMIT 1;

INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
SELECT 'Mercado da semana', 340.50, 'despesa', '2026-03-10', @usuario_id, id
FROM categories
WHERE usuario_id = @usuario_id AND nome = 'Alimentacao'
LIMIT 1;

INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
SELECT 'Combustivel', 180.00, 'despesa', '2026-03-11', @usuario_id, id
FROM categories
WHERE usuario_id = @usuario_id AND nome = 'Transporte'
LIMIT 1;

INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
SELECT 'Aluguel', 1450.00, 'despesa', '2026-03-08', @usuario_id, id
FROM categories
WHERE usuario_id = @usuario_id AND nome = 'Moradia'
LIMIT 1;
