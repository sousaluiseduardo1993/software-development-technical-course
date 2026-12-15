# Gestão de Clientes

[Curso](../../../README.md) / [Pasta anterior](..)

Cadastro, edição e consulta de clientes em uma interface React. O formulário envia os dados à API, que persiste as alterações no MySQL.

| Camada | Tecnologia | Guia |
|---|---|---|
| Interface | React e Vite | [Front-end](frontend/README.md) |
| Serviço e persistência | Express e MySQL | [Back-end](backend/README.md) |

## Execução integrada

Use Node.js 22.18 ou posterior da série 22, npm 10 ou superior e o banco indicado acima. Abra dois terminais na pasta deste sistema. Use o primeiro para a API e o segundo para a interface.

1. Abra o guia de back-end e prepare o ambiente e o banco com dados de demonstração.
2. Confira a porta `3001` e a configuração do cliente. Ao alternar entre as versões do projeto, pare a anterior se ela estiver na mesma porta.
3. Inicie o servidor e siga o guia da interface. Acesse a URL local indicada pelo servidor da interface.

## Verificação manual

Confira o envio do formulário e a atualização da lista ao editar um registro.

Os guias de cada camada registram os comandos disponíveis. A validação completa da integração exige um banco de desenvolvimento configurado.
