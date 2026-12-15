Create database ecommerce;

USE ecommerce;

Create table clientes(
	id int auto_increment primary key,
    nome varchar(100) not null,
    email varchar(100) unique not null,
    senha varchar(10) not null,
    telefone varchar(20),
    criando_em datetime default current_timestamp
);

Create table enderecos (
	id int auto_increment primary key,
	cliente_id int,
    rua varchar(100),
    numero varchar(10),
    complemento varchar(100),
    bairro varchar(50),
    cidade varchar(50),
    estado char(2)
);

Create table categorias (
	id int auto_increment primary key,	
	client_id int,
    data_pedido datetime default current_timestamp,
    status varchar(50) default 'Pendente',
    total decimal(10,2)
);

Create table produtos (
	id int auto_increment primary key,
    cliente_id int,
    data_pedido datetime default current_timestamp,
    status varchar(50) default 'Pendente',
    total decimal(10,2)
);

Create table itens_pedido(
	id int auto_increment primary key,
    pedido_id int,
    produto_id int,
    quantidade int not null,
    preco_unitario decimal(10,2) not null
);

Create table pedidos(
	id int auto_increment primary key,
    pedido_id int,
    data_pedido datetime default current_timestamp,
    situacao varchar(50) default 'Pendente',
    total decimal(10,2)
);
