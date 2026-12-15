# Gestão Financeira · API

[Visão do sistema](../README.md) · [Front-end](../frontend/README.md)

**Express com MySQL ou PostgreSQL** · Porta de desenvolvimento `4000`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Escolha o banco em `DB_CLIENT` e configure as variáveis correspondentes. Para um banco local vazio, use `npm run db:init:mysql` ou `npm run db:init:postgres`. Os scripts de migração ficam em `database`. Use um valor local exclusivo para `JWT_SECRET`.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm run dev` nesta pasta. A URL local padrão é `http://localhost:4000`.

`/api/health` verifica a API. As rotas `/api/auth`, `/api/categories`, `/api/transactions` e `/api/summary` atendem à autenticação, às categorias, aos lançamentos e ao resumo.

## Código e verificações

[src](src) · [src/routes](src/routes) · [src/services](src/services) · [src/config](src/config) · [src/server.js](src/server.js) · [tests](tests) · [scripts](scripts) · [package.json](package.json) · [vercel.json](vercel.json)

- `npm run build` para compilar.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — testes automatizados.

Os cinco testes de integração passaram com uma instância temporária de PostgreSQL.
