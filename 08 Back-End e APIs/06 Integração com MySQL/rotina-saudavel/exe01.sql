CREATE DATABASE api_usuarios;

USE api_usuarios;

CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO usuarios (nome, email) VALUES
('Pessoa 0773', 'ua72badd@example.com'),
('Pessoa 8543', 'u10ef04a@example.com'),
('Pessoa 8906', 'u6b02958@example.com');
