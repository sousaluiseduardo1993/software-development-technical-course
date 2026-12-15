# Saúde e Bem-Estar · Servidor Local · Front-end

[Visão do sistema](../README.md) · [API e banco de dados](../backend/README.md)

**React, TypeScript e Vite**

## Execução local

Prepare a aplicação neste diretório.
```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

A variável `VITE_API_BASE_URL` define a conexão com a API. Referência local para desenvolvimento no computador — `http://localhost:3006`.

Execute `npm run dev` e abra o endereço mostrado pelo Vite.

## Roteiro de uso

Verifique a navegação do painel e os formulários de registro. As chamadas desta versão usam as rotas locais do servidor.

## Arquivos e verificações

[src](src) · [src/features](src/features) · [src/app](src/app) · [src/services](src/services) · [scripts](scripts) · [package.json](package.json)

- `npm run build` para compilar.
- `npm run lint` para analisar o código.
- `npm run typecheck` para checar os tipos.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — verificação dos tipos, ESLint, build, testes automatizados.

A verificação local usou os ícones importados pela interface, extraídos da versão fixada no lockfile. A instalação completa do pacote de ícones ficou pendente.

O Vitest aprovou os 143 testes distribuídos em 43 arquivos. A suíte emitiu avisos de leitura de CSS. Confira a apresentação visual em um navegador.
