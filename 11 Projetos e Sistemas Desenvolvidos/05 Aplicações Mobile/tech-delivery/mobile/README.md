# Tech Delivery · Aplicativo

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

Abra os detalhes de um eletrônico e confira a imagem, o preço e o carrinho. Revise a URL da API se os produtos não carregarem.

## Arquivos e verificações

[src](src) · [src/features](src/features) · [src/navigation](src/navigation) · [src/components](src/components) · [src/services](src/services) · [src/config](src/config) · [package.json](package.json)
