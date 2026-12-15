CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_id_usuario_tipo
  ON categories (id, usuario_id, tipo);

CREATE INDEX IF NOT EXISTS idx_transactions_categoria_usuario_tipo
  ON transactions (categoria_id, usuario_id, tipo);

CREATE INDEX IF NOT EXISTS idx_transactions_usuario_tipo_data_categoria
  ON transactions (usuario_id, tipo, data_lancamento, categoria_id);

ALTER TABLE transactions
  DROP CONSTRAINT IF EXISTS fk_transactions_category;

ALTER TABLE transactions
  DROP CONSTRAINT IF EXISTS fk_transactions_category_user_type;

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category_user_type
    FOREIGN KEY (categoria_id, usuario_id, tipo)
    REFERENCES categories (id, usuario_id, tipo)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;