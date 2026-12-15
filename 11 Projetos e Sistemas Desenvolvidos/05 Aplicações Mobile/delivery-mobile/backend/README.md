# Delivery Mobile · API

[Visão do sistema](../README.md) · [Aplicativo](../mobile/README.md)

**Express, TypeScript, Prisma e MySQL** · Porta de desenvolvimento `3333`

## Preparação

Abra o PowerShell neste diretório. Se já existir um arquivo de ambiente, preserve a configuração local.

```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

Defina `DATABASE_URL` com uma conexão MySQL local e preencha `JWT_SECRET`. Use `npm run prisma:generate` e `npm run prisma:migrate` em um banco de desenvolvimento vazio. O comando `npm run prisma:seed` popula o catálogo de demonstração.

Mantenha as credenciais em `.env`. Use apenas bancos de desenvolvimento para preparar tabelas e dados de exemplo.

## Inicialização e rotas

Execute `npm run dev` nesta pasta. A URL local padrão é `http://localhost:3333`.

Consulte `GET /health` antes de abrir o aplicativo. Os grupos `/auth`, `/products` e `/orders` separam sessão, catálogo e pedidos.

## Código e verificações

[src](src) · [src/routes](src/routes) · [src/modules](src/modules) · [src/database](src/database) · [src/config](src/config) · [prisma](prisma) · [src/server.ts](src/server.ts) · [tests](tests) · [package.json](package.json)

- `npm run build` para compilar.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — geração do cliente Prisma, compilação TypeScript, testes automatizados.
