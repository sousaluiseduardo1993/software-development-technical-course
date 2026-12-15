# Sistema de Usuários

[Curso](../../../README.md) / [Pasta anterior](..)

Uma página HTML consulta uma API em Express. O servidor oferece criação, leitura, atualização e exclusão de usuários em MySQL.

## Preparação local

1. Use Node.js 22 e uma instância de MySQL de desenvolvimento. Revise e execute [mysql.sql](mysql.sql) para preparar o banco `api_usuarios`.
2. Na pasta deste projeto, execute os comandos abaixo. Preencha `DB_USER` e `DB_PASSWORD` no arquivo `.env` antes de iniciar o servidor.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

## API e interface

Execute `npm start` e acesse `http://localhost:3000/usuarios`. O arquivo [server.js](server.js) atende a API e [config/db.js](config/db.js) configura a conexão.

Abra [index.html](index.html) no navegador para consultar a lista. A página e a API compartilham este diretório.

| Operação | Rota |
|---|---|
| Listar | `GET /usuarios` |
| Cadastrar | `POST /usuarios` |
| Atualizar | `PUT /usuarios/:id` |
| Excluir | `DELETE /usuarios/:id` |

Para verificar o fluxo, crie um registro fictício no banco local e confira se a página exibe a alteração após recarregar.
