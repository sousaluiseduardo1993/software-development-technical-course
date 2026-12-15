# Delivery Mobile

[Curso](../../../README.md) / [Pasta anterior](..)

Aplicativo de pedidos com catálogo de produtos, autenticação e comunicação com uma API própria. Inclui cenários de teste do cliente e do servidor.

| Camada | Tecnologia | Guia |
|---|---|---|
| Interface | React Native e Expo | [Aplicativo](mobile/README.md) |
| Serviço e persistência | Express, TypeScript, Prisma e MySQL | [Back-end](backend/README.md) |

## Execução integrada

Use Node.js 22.18 ou posterior da série 22, npm 10 ou superior e o banco indicado acima. Abra dois terminais na pasta deste sistema. Use o primeiro para a API e o segundo para a interface.

1. Abra o guia de back-end e prepare o ambiente e o banco com dados de demonstração.
2. Confira a porta `3333` e a configuração do cliente. Aponte o dispositivo para o endereço do computador que executa a API.
3. Inicie o servidor e siga o guia da interface. Abra o projeto no Expo com o dispositivo na mesma rede.

## Verificação manual

Navegue pelo catálogo, abra um produto e confira as quantidades antes de enviar o pedido. Compare os cenários com os testes da aplicação.

Os guias de cada camada registram os comandos disponíveis. A validação completa da integração exige um banco de desenvolvimento configurado.
