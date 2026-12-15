# Saúde e Bem-Estar · Vercel · API

[Visão do sistema](../README.md) · [Front-end](../frontend/README.md)

**Express e PostgreSQL** · Porta de desenvolvimento `3006`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Use uma base PostgreSQL de desenvolvimento. Preencha `DATABASE_URL` ou `POSTGRES_URL` conforme o exemplo e uma chave local para `JWT_SECRET`. Confira as migrações com `npm run migrate:status` antes de `npm run migrate`.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm run dev` nesta pasta. A URL local padrão é `http://localhost:3006`.

Use `GET /health` e `GET /health/ready`. Os recursos da API são versionados sob `/api/v1`, incluindo `/api/v1/autenticacao`. O script `npm run openapi:check` verifica o contrato disponível.

## Código e verificações

[src](src) · [src/features](src/features) · [src/app](src/app) · [src/services](src/services) · [src/database](src/database) · [tests](tests) · [scripts](scripts) · [automacoes](automacoes) · [package.json](package.json) · [vercel.json](vercel.json)

- `npm run lint` para analisar o código.
- `npm run test:unit` para executar os testes unitários.
- `npm run check` para conferir a aplicação.
- `npm run doctor` para validar o ambiente.

Verificações concluídas em ambiente local — testes unitários.

Os 12 testes unitários da API passaram em ambiente local.
