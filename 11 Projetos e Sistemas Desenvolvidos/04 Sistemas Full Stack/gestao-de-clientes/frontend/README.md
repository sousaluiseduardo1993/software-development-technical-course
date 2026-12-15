# Gestão de Clientes · Front-end

[Visão do sistema](../README.md) · [API e banco de dados](../backend/README.md)

**React e Vite**

## Execução local

Prepare a aplicação neste diretório.
```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

A variável `VITE_API_URL` define a conexão com a API. Referência local para desenvolvimento no computador — `http://localhost:3001`.

Execute `npm run dev` e abra o endereço mostrado pelo Vite.

## Roteiro de uso

Confira o envio do formulário e a atualização da lista ao editar um registro.

## Arquivos e verificações

[src](src) · [src/pages](src/pages) · [src/components](src/components) · [src/services](src/services) · [package.json](package.json)

- `npm run build` para compilar.
- `npm run lint` para analisar o código.

Verificações concluídas em ambiente local — build, ESLint.
