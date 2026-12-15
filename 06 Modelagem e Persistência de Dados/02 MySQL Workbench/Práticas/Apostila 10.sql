-- Comando de remoção do banco omitido;

CREATE DATABASE empresa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE empresa_db;

CREATE TABLE IF NOT EXISTS Clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE,
  cpf VARCHAR(20) UNIQUE,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  preco DECIMAL(10,2) CHECK (preco >= 0),
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT,
  data_pedido DATETIME DEFAULT CURRENT_TIMESTAMP,
  valor_total DECIMAL(10,2) CHECK (valor_total >= 0),
  FOREIGN KEY (cliente_id) REFERENCES Clientes(id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS TabelaPrecos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produto_id INT NOT NULL,
  preco DECIMAL(10,2) CHECK (preco >= 0),
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (produto_id) REFERENCES Produtos(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

INSERT INTO Clientes (nome, email, cpf) VALUES ('Pessoa 1964', 'u8e30ee7@example.com','09668536538');

INSERT INTO Produtos (nome, descricao, preco) VALUES ('Produto A','Desc A', 10.00);

INSERT INTO TabelaPrecos (produto_id, preco) VALUES (1, 10.00);

DROP ROLE IF EXISTS leitor, editor, administrador;

CREATE ROLE leitor;

CREATE ROLE editor;

CREATE ROLE administrador;

DROP USER IF EXISTS 'joao'@'localhost', 'maria'@'localhost', 'admin_user'@'localhost';

SET DEFAULT ROLE leitor FOR 'joao'@'localhost';

SET DEFAULT ROLE editor FOR 'maria'@'localhost';

SET DEFAULT ROLE administrador FOR 'admin_user'@'localhost';

CREATE OR REPLACE VIEW v_roles_permissoes AS
SELECT grantee, table_name, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'empresa_db';

DROP TABLE IF EXISTS AuditoriaPrecos;

CREATE TABLE AuditoriaPrecos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produto_id INT,
  preco_antigo DECIMAL(10,2),
  preco_novo DECIMAL(10,2),
  alterado_por VARCHAR(100),
  alterado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

DELIMITER //

CREATE TRIGGER trg_update_preco
BEFORE UPDATE ON TabelaPrecos
FOR EACH ROW
BEGIN
  INSERT INTO AuditoriaPrecos (produto_id, preco_antigo, preco_novo, alterado_por)
  VALUES (OLD.produto_id, OLD.preco, NEW.preco, CURRENT_USER());
END//

DELIMITER ;

FLUSH PRIVILEGES;

USE empresa_db;

SELECT '--- JOAO: TESTE SELECT Clientes ---' AS etapa;

SELECT * FROM Clientes;

INSERT INTO Clientes (nome, email, cpf) VALUES ('Pessoa 6796','ubaa875b@example.com','06978944900');

SELECT '--- MARIA: TESTE SELECT ---' AS etapa;

SELECT * FROM TabelaPrecos;

SELECT '--- MARIA: TESTE INSERT ---' AS etapa;

INSERT INTO TabelaPrecos (produto_id, preco) VALUES (1, 11.11);

SELECT '--- MARIA: TESTE UPDATE ---' AS etapa;

UPDATE TabelaPrecos SET preco = 12.34 WHERE id = 1;

SELECT '--- MARIA: TESTE DELETE ---' AS etapa;

DELETE FROM TabelaPrecos WHERE id = 9999;

SELECT '--- ADMIN: TESTE UPDATE ---' AS etapa;

UPDATE TabelaPrecos SET preco = 99.99 WHERE id = 1;

SELECT '--- ADMIN: TESTE DELETE ---' AS etapa;

DELETE FROM TabelaPrecos WHERE id = 2;

USE empresa_db;

FLUSH PRIVILEGES;

USE mysql;

DROP USER IF EXISTS 'joao'@'localhost';

DROP USER IF EXISTS 'maria'@'localhost';

DROP USER IF EXISTS 'admin_user'@'localhost';

DROP ROLE IF EXISTS leitor, editor, administrador;

-- Comando de remoção do banco omitido;

FLUSH PRIVILEGES;
