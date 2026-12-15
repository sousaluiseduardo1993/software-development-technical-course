# Saúde e Bem-Estar · Servidor Local · API

[Visão do sistema](../README.md) · [Front-end](../frontend/README.md)

**Express e MySQL** · Porta de desenvolvimento `3006`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Aponte `MYSQL_URL` ou as variáveis `DB_*` para uma instância MySQL de desenvolvimento. Configure `JWT_SECRET`. Confira `src/database/migrations` antes de executar `npm run migrate`.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm run dev` nesta pasta. A URL local padrão é `http://localhost:3006`.

Use `GET /health` e `GET /health/ready`. As rotas locais incluem `/autenticacao`, `/habitos`, `/refeicoes`, `/treinos` e `/hidratacao`.

## Código e verificações

[src](src) · [src/features](src/features) · [src/app](src/app) · [src/services](src/services) · [src/database](src/database) · [src/server.js](src/server.js) · [scripts](scripts) · [automacoes](automacoes) · [package.json](package.json)

- `npm run lint` para analisar o código.
- `npm run check` para conferir a aplicação.
- `npm run doctor` para validar o ambiente.
