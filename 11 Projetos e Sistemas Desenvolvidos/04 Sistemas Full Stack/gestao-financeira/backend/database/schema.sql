CREATE DATABASE IF NOT EXISTS gestao_financeira_pessoal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestao_financeira_pessoal;

DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  tipo ENUM('receita', 'despesa') NOT NULL,
  usuario_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_categories_user
    FOREIGN KEY (usuario_id) REFERENCES users(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  UNIQUE KEY uq_categories_user_nome_tipo (usuario_id, nome, tipo)
);

CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  descricao VARCHAR(180) NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  tipo ENUM('receita', 'despesa') NOT NULL,
  data_lancamento DATE NOT NULL,
  usuario_id INT NOT NULL,
  categoria_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
