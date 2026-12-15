# Delivery Mobile · Aplicativo

[Visão do sistema](../README.md) · [API e banco de dados](../backend/README.md)

**React Native e Expo**

## Execução local

Prepare a aplicação neste diretório.
```powershell
npm ci
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

A variável `EXPO_PUBLIC_API_URL` define a conexão com a API. Referência local para desenvolvimento no computador — `http://localhost:3333`. Em aparelho físico, substitua `localhost` pelo IP do computador na rede local. No emulador Android padrão, use `10.0.2.2` para alcançar o computador.

Execute `npm start` e abra o aplicativo pelo Expo.

## Roteiro de uso

Navegue pelo catálogo, abra um produto e confira as quantidades antes de enviar o pedido. Compare os cenários com os testes da aplicação.

## Arquivos e verificações

[src](src) · [src/features](src/features) · [src/navigation](src/navigation) · [src/components](src/components) · [src/services](src/services) · [src/config](src/config) · [tests](tests) · [package.json](package.json)

- `npm run test` para executar a suíte.

Verificações concluídas em ambiente local — testes automatizados.

Para reproduzir os testes, instale as dependências completas do Expo em uma pasta limpa.
