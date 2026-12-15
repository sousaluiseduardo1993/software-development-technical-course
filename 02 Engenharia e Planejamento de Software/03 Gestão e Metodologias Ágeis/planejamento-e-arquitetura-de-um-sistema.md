# Planejamento e arquitetura de um sistema

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

Relatório – Planejamento e Arquitetura de um Sistema Desktop em Java

### 1. Nome do Projeto e Cenário Escolhido

Projeto: Sistema de Cadastro de Clientes

Cenário: Aplicação para gerenciar informações de clientes, incluindo nome, endereço, telefone e histórico de compras.

### 2. Pesquisa sobre Java Desktop, Swing e JavaFX

Java Desktop:

Java permite criar aplicações gráficas para computador usando bibliotecas como Swing e JavaFX. Essas aplicações rodam em qualquer sistema operacional com a máquina virtual Java instalada.

Java Swing:

· Biblioteca gráfica mais antiga do Java.

· Possui componentes como botões, tabelas e menus.

· Visual simples, pode parecer “antigo” se não for customizado.

· Fácil de usar e estável.

JavaFX:

· Tecnologia mais nova para interfaces gráficas em Java.

· Suporta gráficos modernos, animações e estilos com CSS.

· Mais flexível e visualmente atraente.

· Pode exigir mais configuração inicial.

Diferença Principal:

Swing é mais simples e antigo, JavaFX é mais moderno e personalizável.

Exemplos de Aplicações Desktop em Java:

· NetBeans IDE (feito com Swing)

· Scene Builder (feito com JavaFX)

· JEdit (editor de texto em Java)

Vantagens de usar Java para Desktop:

· Funciona em qualquer sistema com Java instalado (portabilidade).

· Grande quantidade de bibliotecas e recursos.

· Comunidade ativa e muito material de estudo.

Desvantagens:

· Swing tem aparência antiga.

· Pode ser mais lento que aplicações nativas.

· JavaFX não vem por padrão em todas as versões do Java.

### 3. Planejamento da Interface Gráfica (GUI)

📷 Desenho da Interface (descrição para você desenhar e fotografar):

· Janela Principal: “Cadastro de Clientes”

· Campos: Nome, Endereço, Telefone, Histórico de Compras

· Botões: Cadastrar, Atualizar, Excluir, Pesquisar

· Tabela na parte inferior para listar clientes cadastrados.

### 4. Diagrama de Classes e Entidades

Classe: Cliente

· Atributos:

o nome: String

o endereco: String

o telefone: String

o historicoCompras: String

· Métodos:

o cadastrar()

o atualizar()

o excluir()

o pesquisar()

Classe: ClienteService

· Atributos:

o listaClientes: List&lt;Cliente&gt;

· Métodos:

o adicionarCliente(Cliente c)

o atualizarCliente(Cliente c)

o removerCliente(String nome)

o buscarCliente(String nome)

Classe: TelaCadastro

· Atributos:

o campos de texto para dados do cliente

o tabela de listagem

· Métodos:

o exibirTela()

o capturarDados()

o atualizarTabela()

### 5. Ciclo de Vida do Desenvolvimento de Software (SDLC)

Fases do SDLC:

### 1. Levantamento/Análise de Requisitos

### 2. Design/Planejamento

### 3. Implementação (codificação)

### 4. Testes

### 5. Implantação

### 6. Manutenção

Em qual fase estamos:

Essa atividade está na fase de análise e design, pois estamos definindo requisitos, planejando a interface e criando o modelo de classes antes de codificar.

Importância:

Planejar antes de programar evita erros, economiza tempo e garante que o sistema atenda às necessidades do usuário.
