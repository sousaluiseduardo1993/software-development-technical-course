alter table clientes
change column telefone celular varchar(15);

rename table clientes to usuarios;

alter table usuarios
add column telefone varchar (12) after email;

alter table enderecos add column cep varchar (10) after estado;

alter table usuarios
add index idx_email (email);
