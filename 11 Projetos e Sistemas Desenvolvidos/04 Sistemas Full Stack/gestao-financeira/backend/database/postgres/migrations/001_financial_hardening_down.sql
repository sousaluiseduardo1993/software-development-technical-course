ALTER TABLE transactions
  DROP CONSTRAINT IF EXISTS fk_transactions_category_user_type;

ALTER TABLE transactions
  DROP CONSTRAINT IF EXISTS fk_transactions_category;

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category
    FOREIGN KEY (categoria_id)
    REFERENCES categories (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS idx_transactions_categoria_id
  ON transactions (categoria_id);

DROP INDEX IF EXISTS idx_transactions_usuario_tipo_data_categoria;
DROP INDEX IF EXISTS idx_transactions_categoria_usuario_tipo;
DROP INDEX IF EXISTS uq_categories_id_usuario_tipo;