# Tech Delivery · API

[Visão do sistema](../README.md) · [Aplicativo](../mobile/README.md)

**Express, TypeScript, Prisma e MySQL** · Porta de desenvolvimento `3333`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Crie uma base MySQL exclusiva para o Tech Delivery. Ajuste `DATABASE_URL` e `JWT_SECRET`. Execute `npm run prisma:generate` e `npm run prisma:migrate`. Para carregar os produtos de exemplo, execute `npm run prisma:seed`.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm run dev` nesta pasta. A URL local padrão é `http://localhost:3333`.

Consulte `GET /health`. Os grupos `/auth`, `/products` e `/orders` conectam o cliente ao catálogo e aos pedidos.

## Código e verificações

[src](src) · [src/routes](src/routes) · [src/modules](src/modules) · [src/database](src/database) · [src/config](src/config) · [prisma](prisma) · [src/server.ts](src/server.ts) · [tests](tests) · [package.json](package.json)

- `npm run build` para compilar.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — geração do cliente Prisma, compilação TypeScript, testes automatizados.
