ALTER TABLE transactions
  DROP FOREIGN KEY fk_transactions_category_user_type;

ALTER TABLE transactions
  ADD INDEX idx_transactions_categoria_id (categoria_id);

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category
    FOREIGN KEY (categoria_id)
    REFERENCES categories (id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;

ALTER TABLE transactions
  DROP INDEX idx_transactions_usuario_tipo_data_categoria,
  DROP INDEX idx_transactions_categoria_usuario_tipo;

ALTER TABLE categories
  DROP INDEX idx_categories_id_usuario_tipo;
