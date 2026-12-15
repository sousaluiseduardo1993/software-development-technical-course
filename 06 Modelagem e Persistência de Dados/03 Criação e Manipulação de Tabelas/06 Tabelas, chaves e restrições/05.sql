USE `cap3_tabelas_dados`;

ALTER TABLE comclien ADD COLUMN c_cidaclien VARCHAR(50);

ALTER TABLE comclien ADD COLUMN c_estclien VARCHAR(50);

ALTER TABLE comclien DROP COLUMN c_estclien;

ALTER TABLE comclien ADD COLUMN c_estaclien VARCHAR(50);

ALTER TABLE comclien MODIFY COLUMN c_estaclien VARCHAR(100);
