# Saúde e Bem-Estar · Vercel · Front-end

[Visão do sistema](../README.md) · [API e banco de dados](../backend/README.md)

**React, TypeScript e Vite**

Use Node.js 22.18 ou posterior da série 22 e npm 10 ou superior. A geração de tipos da API depende dessa versão do Node.js.
## Execução local

Prepare a aplicação neste diretório.
```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

A variável `VITE_API_BASE_URL` define a conexão com a API. Referência local para desenvolvimento no computador — `http://localhost:3006`.

Execute `npm run dev` e abra o endereço mostrado pelo Vite.

## Roteiro de uso

Confira a URL da API na configuração da aplicação. Ao testar localmente, mantenha o destino no servidor de desenvolvimento.

## Arquivos e verificações

[src](src) · [src/features](src/features) · [src/app](src/app) · [src/services](src/services) · [scripts](scripts) · [package.json](package.json) · [vercel.json](vercel.json)

- `npm run build` para compilar.
- `npm run lint` para analisar o código.
- `npm run typecheck` para checar os tipos.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — build, ESLint, verificação dos tipos, testes automatizados.

A verificação local usou os ícones importados pela interface, extraídos da versão fixada no lockfile. A instalação completa do pacote de ícones ficou pendente.

O Vitest aprovou os 149 testes distribuídos em 45 arquivos. A suíte emitiu avisos de leitura de CSS. Confira a apresentação visual em um navegador.
