ALTER TABLE categories
  ADD INDEX idx_categories_id_usuario_tipo (id, usuario_id, tipo);

ALTER TABLE transactions
  ADD INDEX idx_transactions_categoria_usuario_tipo (categoria_id, usuario_id, tipo),
  ADD INDEX idx_transactions_usuario_tipo_data_categoria (usuario_id, tipo, data_lancamento, categoria_id);

ALTER TABLE transactions
  DROP FOREIGN KEY fk_transactions_category;

ALTER TABLE transactions
  ADD CONSTRAINT fk_transactions_category_user_type
    FOREIGN KEY (categoria_id, usuario_id, tipo)
    REFERENCES categories (id, usuario_id, tipo)
    ON DELETE RESTRICT
    ON UPDATE CASCADE;
