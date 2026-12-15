# Gestão de Clientes · API

[Visão do sistema](../README.md) · [Front-end](../frontend/README.md)

**Express e MySQL** · Porta de desenvolvimento `3001`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Crie o banco `clientes_db` com o arquivo `database/schema.sql` da raiz do sistema. Preencha `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`. O servidor lê `PORT` do ambiente.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm start` nesta pasta. A URL local padrão é `http://localhost:3001`.

`/clientes` concentra as operações do cadastro. Verifique a lista antes e depois de cadastrar um cliente fictício.

## Código e verificações

[routes](routes) · [config](config) · [server.js](server.js) · [package.json](package.json)

Confira as rotas com dados fictícios e valide a resposta no cliente.
