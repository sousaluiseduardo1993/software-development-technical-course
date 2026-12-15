# Gestão Financeira · Front-end

[Visão do sistema](../README.md) · [API e banco de dados](../backend/README.md)

**React e Vite**

## Execução local

Prepare a aplicação neste diretório.
```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

A variável `VITE_API_URL` define a conexão com a API. Referência local para desenvolvimento no computador — `http://localhost:4000/api`.

Execute `npm run dev` e abra o endereço mostrado pelo Vite.

## Roteiro de uso

Crie uma categoria e registre uma entrada e uma saída. Compare os lançamentos com o resultado exibido no resumo.

## Arquivos e verificações

[src](src) · [src/pages](src/pages) · [src/components](src/components) · [src/routes](src/routes) · [src/services](src/services) · [package.json](package.json) · [vercel.json](vercel.json)

- `npm run build` para compilar.
- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — build, testes automatizados.

A verificação local usou os ícones importados pela interface, extraídos da versão fixada no lockfile. A instalação completa do pacote de ícones ficou pendente.
