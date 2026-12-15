DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

DROP TYPE IF EXISTS transaction_type;

CREATE TYPE transaction_type AS ENUM ('receita', 'despesa');

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  tipo transaction_type NOT NULL,
  usuario_id INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_categories_user
    FOREIGN KEY (usuario_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT uq_categories_user_nome_tipo UNIQUE (usuario_id, nome, tipo)
);

CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  descricao VARCHAR(180) NOT NULL,
  valor NUMERIC(12, 2) NOT NULL,
  tipo transaction_type NOT NULL,
  data_lancamento DATE NOT NULL,
  usuario_id INTEGER NOT NULL,
  categoria_id INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_transactions_valor CHECK (valor > 0),
  CONSTRAINT fk_transactions_user
    FOREIGN KEY (usuario_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_transactions_category
    FOREIGN KEY (categoria_id) REFERENCES categories(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_categories_usuario_nome_tipo ON categories (usuario_id, nome, tipo);
CREATE INDEX idx_transactions_usuario_data ON transactions (usuario_id, data_lancamento);

CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();

CREATE TRIGGER trg_categories_updated_at
BEFORE UPDATE ON categories
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();

CREATE TRIGGER trg_transactions_updated_at
BEFORE UPDATE ON transactions
FOR EACH ROW
EXECUTE FUNCTION set_updated_at_timestamp();