use sistema_vistoria_df;

INSERT INTO funcionario (nome, email, matricula, senha, cargo)
VALUES 
('Pessoa 3542', 'ub4b2181@example.com','0852638','Demo1179', 'Vistoriador'),
('Pessoa 1770', 'u56f7c5d@example.com','0609389','Demo6708', 'Gerente');

INSERT INTO cliente (nome, cpf, telefone, email, senha)
VALUES ('Pessoa 2659','07795510281','08398183688840', 'ue4cdb75@example.com','Demo4028');

INSERT INTO veiculo (placa, tipo_veiculo, nome_veiculo, modelo, ano_veiculo, chassi, observacoes, idCliente)
VALUES ('ABC0A00', 'Carro', 'Ford Fusion', 'Titanium', 2018,'06686198124544', 'Pequenos arranhões na porta do motorista.', 1);

INSERT INTO agendamento (data_agendamento, hora, tipo_vistoria, status_agendamento, idCliente, idVeiculo)
VALUES ('2025-09-15', '10:30:00', 'Vistoria Prévia', 'Pendente', 1, 1);

INSERT INTO agendamento (data_agendamento, hora, tipo_vistoria, status_agendamento, idCliente, idVeiculo)
VALUES ('2025-09-01', '14:00:00', 'Vistoria de Transferência', 'Concluido', 1, 1);

INSERT INTO vistoria (data_vistoria, resultado, observacoes, idAgendamento, idFuncionario)
VALUES ('2025-09-01', 'Aprovado', 'Vistoria completa e sem falhas graves.', 2, 1);

INSERT INTO pagamento (forma_pagamento, valor, data_pagamento, idVistoria)
VALUES ('Pix', 150.00, '2025-09-01', 1);

INSERT INTO agendamento (data_agendamento, hora, tipo_vistoria, status_agendamento, idCliente, idVeiculo)
VALUES ('2025-08-28', '09:00:00', 'Vistoria Cautelar', 'Cancelado', 1, 1);

INSERT INTO funcionario (nome, email, matricula, senha, cargo) VALUES
('Pessoa 8841', 'u034dd51@example.com','0936800','Demo1179', 'Vistoriador'),
('Pessoa 2389', 'u1292e07@example.com','0974640','Demo1179', 'Vistoriador'),
('Pessoa 8317', 'u5f1ff49@example.com','0380481','Demo1179', 'Vistoriador'),
('Pessoa 0569', 'u93f83cb@example.com','0576500','Demo1179', 'Vistoriador'),
('Pessoa 5701', 'u1cb94e1@example.com','0800545','Demo1179', 'Vistoriador'),
('Pessoa 7910', 'u1d3e95a@example.com','0942840','Demo1179', 'Vistoriador'),
('Pessoa 9370', 'u5fb595a@example.com','0848464','Demo1179', 'Vistoriador'),
('Pessoa 4827', 'u643ad96@example.com','0100469','Demo1179', 'Vistoriador'),
('Pessoa 2414', 'u7387751@example.com','0897860','Demo1179', 'Vistoriador'),
('Pessoa 3354', 'u550952d@example.com','0134382','Demo1179', 'Vistoriador');

select * from cliente;

select * from veiculo;

select * from agendamento;

select * from vistoria;

select * from pagamento;

select * from funcionario;

SELECT * FROM desligamento_funcionario;
