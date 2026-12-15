alter table clientes
change column telefone celular varchar(15);

rename table clientes to usuarios;

alter table usuarios
add column telefone varchar (12) after email;

alter table enderecos add column cep varchar (10) after estado;

alter table usuarios
add index idx_email (email);

ALTER TABLE usuarios ADD COLUMN cpf varchar(14) after celular;

ALTER TABLE usuarios DROP COLUMN telefone;

ALTER TABLE usuarios MODIFY celular varchar(20);

ALTER TABLE usuarios MODIFY senha varchar(20);

ALTER TABLE enderecos ADD COLUMN cep VARCHAR(14) AFTER estado;

ALTER TABLE categorias
DROP COLUMN client_id,  
DROP COLUMN data_pedido,
DROP COLUMN status,  
DROP COLUMN total;

ALTER TABLE categorias
ADD COLUMN nome VARCHAR(255) NOT NULL,
ADD COLUMN descricao TEXT;

ALTER TABLE produtos 
    DROP COLUMN cliente_id,
    DROP COLUMN data_pedido,
    DROP COLUMN status,
    DROP COLUMN total;

ALTER TABLE produtos
    ADD COLUMN nome VARCHAR(100) NOT NULL,
    ADD COLUMN descricao TEXT,
    ADD COLUMN preco DECIMAL(10,2) NOT NULL,
    ADD COLUMN estoque INT NOT NULL DEFAULT 0,
    ADD COLUMN categoria_id INT;

ALTER TABLE pedidos 
    DROP COLUMN pedido_id;

ALTER TABLE pedidos 
    CHANGE COLUMN situacao status VARCHAR(50);

ALTER TABLE pedidos 
    ADD COLUMN cliente_id INT AFTER id;

ALTER TABLE itens_pedido
    MODIFY COLUMN quantidade INT NOT NULL,
    MODIFY COLUMN preco_unitario DECIMAL(10,2) NOT NULL;

ALTER TABLE itens_pedido
  ADD CONSTRAINT fk_itens_pedido_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id);

ALTER TABLE itens_pedido
  ADD CONSTRAINT fk_itens_pedido_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id);
