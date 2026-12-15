# Requisitos do módulo financeiro

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

Documento de Requisitos de Software (SRS)

Visão Geral

Nome do Projeto: Módulo Financeiro – ERP Interno

Objetivo:Desenvolver um sistema de controle financeiro simplificado que permita o registro, organização e análise de compras, pagamentos, movimentações de caixa e relatórios financeiros para pequenos negócios ou controle pessoal.

### 1. Área de Pagamentos

1.1 Funcionalidade: Registrar ComprasO sistema deve permitir o registro de até 10 compras, solicitando o nome da compra e o valor correspondente. O valor deve ser validado como positivo. Cada compra atualiza automaticamente o total acumulado de compras.

1.2 Funcionalidade: Listar ComprasPermite a visualização de todas as compras registradas, exibindo o nome e o valor formatado. A listagem só será exibida caso existam registros.

1.3 Funcionalidade: Registrar PagamentosPermite o registro de até 10 pagamentos. Para cada pagamento, o sistema solicita o nome e o valor, validando que este seja positivo. O valor é somado ao total de pagamentos.

1.4 Funcionalidade: Listar PagamentosApresenta todos os pagamentos registrados com seus respectivos valores. A visualização é exibida somente se houver registros.

1.5 Funcionalidade: Saldo FinanceiroO sistema calcula e exibe o saldo entre pagamentos realizados e compras efetuadas: Saldo = Total de Pagamentos - Total de Compras

### 2. Controle de Caixa

2.1 Funcionalidade: Registrar EntradaO sistema permite registrar valores de entrada no caixa. Apenas valores positivos são aceitos. Cada entrada aumenta o total acumulado no caixa.

2.2 Funcionalidade: Registrar SaídaRegistra valores de saída no caixa. Também aceita apenas valores positivos. O valor registrado é somado ao total de saídas.

2.3 Funcionalidade: Saldo de CaixaExibe o saldo disponível no caixa com base nas entradas e saídas: Saldo em Caixa = Entradas - Saídas

### 3. Relatórios Financeiros

3.1 Funcionalidade: Total de ComprasGera um relatório com o valor total acumulado de compras registradas.

### 3.2 Funcionalidade: Total de PagamentosExibe o valor total de pagamentos realizados.

3.3 Funcionalidade: Total de Entradas no CaixaApresenta o total de valores que entraram no caixa.

### 3.4 Funcionalidade: Total de Saídas do CaixaMostra o valor total que saiu do caixa.

3.5 Funcionalidade: Relatório GeralGera um resumo com os seguintes dados:- Total de Compras- Total de Pagamentos- Saldo Financeiro (pagamentos - compras)- Saldo do Caixa (entradas - saídas)- Data da emissão- Número simbólico de nota fiscal

### 4. Regras e Restrições Técnicas

• Limite de registros: Até 10 compras e 10 pagamentos por execução.• Validação de entrada: Todos os valores numéricos devem ser positivos.• Formatos: Valores monetários são apresentados com duas casas decimais (R$ x.xx).• Segurança e controle: O sistema não permite registros duplicados além do limite pré-definido e evita operações inválidas com tratamento direto no momento da entrada.

### 5. Possibilidades de Expansão Futuras

• Integração com banco de dados para persistência de dados.• Autenticação de usuários.• Exportação de relatórios em PDF.• Interface gráfica amigável (GUI) para desktop ou web.
