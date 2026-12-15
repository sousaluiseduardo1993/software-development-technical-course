CREATE DATABASE escola;

USE escola;

CREATE TABLE alunos(
		nome VARCHAR(50),
        matricula INT,
        data_nascimento DATE,
        cpf CHAR(15),
        telefone VARCHAR(19)
);

CREATE TABLE curso(
        descrição VARCHAR(50),
        carga_horaria INT,
        segmento VARCHAR(20),
        data_inicio DATE,
        data_termino DATE
);

CREATE TABLE professor(
		nome VARCHAR(50),
		formacao VARCHAR(50)
);

INSERT INTO alunos(nome,matricula,data_nascimento,cpf,telefone)
VALUES('Pessoa 4876',02036249,"1993-05-03",'04220243720','0415391198409');

SELECT * FROM alunos;
