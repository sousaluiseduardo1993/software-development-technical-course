# Visão do produto

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

## Página 1

### 1. Introdução

Este documento tem por objetivo trazer clareza quanto à necessidade de desenvolver/implantar o Sistema de Gerenciamento de Tarefas, disponibilizando detalhes sobre as características-chave necessárias para o produto, partes interessadas, restrições e riscos, dentre outras informações relevantes para entendimento da necessidade e do que se pretende alcançar com o projeto

### 1.1. Escopo e Alinhamento Estratégico

O projeto visa a criação de um sistema para gerenciamento eficiente de tarefas, permitindo a atribuição, acompanhamento e conclusão de atividades. Ele está alinhado com as metas dos Stakeholders, visando aumentar a produtividade e organização dos processos internos.

### 1.2. Definições, Acrônimos e Abreviações

● Tarefa: Unidade de trabalho atribuída a um usuário.

● Usuário: Pessoa que utiliza o sistema para gerenciar suas tarefas.

● Administrador: Responsável por configurar o sistema e gerenciar usuários

### 2. Análise de Contexto

### 2.1. Detalhamento da Necessidade

### 2.1.1. Descrição do Problema

Atualmente, as equipes enfrentam dificuldades no acompanhamento e gerenciamento de tarefas, o que leva à falta de visibilidade, atrasos e ineficiência na execução das atividades.

### 2.1.2. Parte(s) afetada(s)

● Equipe de trabalho que lidam com múltiplas tarefas simultaneamente.

● Gestores que precisam acompanhar o progresso das atividades.

● Colaboradores que necessitam de organização para otimizar o tempo

### 4 de 16

## Página 2

### 2.1.3. Impacto

A ausência de um sistema eficiente resulta em retrabalho,falta de clareza sobre responsabilidade e dificuldade na priorização de atividades.

### 2.1.4. Solução de Sucesso

● Um sistema centralizado que permita criação, atribuição e monitoramento de tarefas.

● Notificações automáticas sobre prazos e atualizações.

● Relatórios para análise de produtividade.

### 2.2. Alternativas

### 2.2.1. Alternativa 1: Utilização de Planilhas Compartilhadas

Utilizar planilhas colaborativas (como Google Sheets ou Excel Online)

como ferramenta de controle de tarefas. Atribuições podem ser organizadas por colunas (responsável, status, prazo etc.), permitindo que as equipes registrem e atualizem o progresso das atividades manualmente

### 2.2.2. Alternativa 2: Implementação de Sistema Automatizado

Desenvolver ou adquirir um sistema de gerenciamento de tarefas que ofereça funcionalidades como criação e atribuição de tarefas, definição de prazos, alertas automáticos, dashboards e integração com outras ferramentas corporativas (como e-mail, calendário, ou softwares de BI).

### 3. Partes Interessadas

Para garantir que o Sistema de Gerenciamento de Tarefas atenda plenamente às necessidades dos usuários e demais envolvidos, é fundamental identificar todas as partes interessadas. Essas partes desempenham um papel essencial no desenvolvimento do projeto, influenciando requisitos, funcionalidades e a implementação do sistema.

Abaixo, listamos as principais partes interessadas, seus representantes e seus respectivos papeis no projeto.

### 3.1. Partes Interessadas

Unidade Representada por Envolvimento com o projeto

### 5 de 16

## Página 3

Diretoria de TI Participante (Gerente de TI) Define requisitos técnicos e garante a viabilidade tecnológica do sistema.

Departamento de

Operações

Participante

(Coordenadora)

Define requisitos operacionais e processos internos que o sistema deve contemplar.

Equipe de Usuários

Finais

Participante (Supervisor) Representa as necessidades e tarefas.

Setor de

Compliance e

Segurança

Ana Souza (Especialista em Segurança)

Avalia requisitos de conformidade com LGPD e diretrizes de segurança da informação.

Equipe de

Desenvolvimento

Pedro Lima (Líder de

Desenvolvimento)

Responsável pela implementação técnica do sistema, integração com outras ferramentas e manutenção.

### 3.1.1. Detalhamento dos Representantes das Partes

Interessadas

Nome Participante

E-mail institucional usuario@example.com

Responsabilidades ● Responsável por definir os requisitos técnicos do sistema.

● Validação da infraestrutura necessária para implementação.

● Garantia da integração com sistemas existentes.

Nome Participante

E-mail institucional usuario@example.com

Responsabilidades ● Definição dos processos operacionais a serem contemplados no sistema.

● Validação das funcionalidades de atribuição e acompanhamento de tarefas.

Nome Participante

### 6 de 16

## Página 4

E-mail institucional usuario@example.com

Responsabilidades ● Representação dos usuários finais.

● Teste de usabilidade e experiência do usuário.

● Reporte de dificuldades e melhorias.

Nome Ana Souza

E-mail institucional usuario@example.com

Responsabilidades ● Garantia da conformidade do sistema com normas de segurança e LGPD.

● Definição de requisitos para controle de acesso e proteção de dados.

Nome Pedro Lima

E-mail institucional usuario@example.com

Responsabilidades ● Implementação do sistema e desenvolvimento das funcionalidades.

● Manutenção da aplicação e correção de bugs.

● Suporte técnico às demais partes interessadas

### 3.2. Usuários

Tipo do usuário Administrador

Representante(s) Participante (TI)

Descrição Usuário responsável pela configuração e manutenção do sistema, controle de acessos e suporte técnico.

Responsabilidad es

● Gerenciar permissões e acessos dos usuários.

● Configurar regras e políticas do sistema.

● Realizar manutenção e atualizações do sistema.

● Monitorar logs e atividades do sistema.

Tipo do usuário Gestor de Projetos

Representante(s) Participante

### 7 de 16

## Página 5

Descrição Responsável por acompanhar e distribuir tarefas, garantindo a conclusão dos trabalhos dentro do prazo.

Responsabilidad es

● Criar e atribuir tarefas aos membros da equipe.

● Definir prazos e prioridades.

● Monitorar o progresso das tarefas.

● Gerar relatórios de desempenho.

Tipo do usuário Usuário Comum

Representante(s) Participante

Descrição Usuário final que executa tarefas e interage com o sistema para gerenciar suas atividades diárias.

Responsabilidad es

● Criar, visualizar e concluir tarefas.

● Comentar e atualizar status das atividades.

● Receber notificações e lembretes sobre prazos.

Tipo do usuário Auditor

Representante(s) Ana Souza

Descrição Responsável por garantir conformidade e boas práticas no uso do sistema.

Responsabilidad es

● Revisar logs e atividades do sistema.

● Verificar a segurança e conformidade com a LGPD.

● Avaliar o desempenho do sistema.

Tipo do usuário Desenvolvedor

Representante(s) Pedro Lima

Descrição Usuário técnico responsável pela implementação e manutenção do sistema.

Responsabilidad es

● Desenvolver novas funcionalidades e corrigir erros.

● Implementar melhorias baseadas no feedback dos usuários.

● Integrar o sistema com outras ferramentas.

### 3.3. Necessidades das Partes Interessadas ou Usuários

A seguir, são descritas as principais necessidades identificadas pelas partes interessadas e usuários do sistema, incluindo seus motivadores, a situação atual e a solução ideal esperada.

### 8 de 16

## Página 6

### 3.3.1. Melhor Controle e Acompanhamento de Tarefas

Parte(s)

Interessada(s)

Gestores de Projetos, Usuários Comuns

Motivadores Falta de visibilidade sobre o andamento das tarefas e dificuldades na priorização.

Situação atual Uso de planilhas Excel ou anotações manuais para controlar prazos e tarefas.

Solução ideal Um painel interativo no sistema que permite cadastrar, visualizar e acompanhar tarefas em tempo real, com indicadores de progresso e notificações.

### 3.3.2. Notificações Automáticas e Alertas

Parte(s)

Interessada(s)

Usuários Comuns, Administradores

Motivadores Esquecimento de prazos e falta de acompanhamento das tarefas.

Situação atual Dependência de anotações manuais, e-mails e reuniões para lembrar de prazos.

Solução ideal O sistema deve enviar notificações automáticas via e-mail, WhatsApp ou SMS para lembrar de prazos e status de tarefas.

### 3.3.3. Relatórios Gerenciais e Indicadores de

Desempenho

Parte(s)

Interessada(s)

Gestores de Projetos, Administradores

Motivadores Dificuldade em mensurar a produtividade e identificar gargalos no fluxo de trabalho.

Situação atual Relatórios manuais gerados em planilhas, sujeitos a erros e desatualização.

Solução ideal Um módulo de relatórios no sistema, permitindo exportação de dados e análise de métricas como tempo médio de conclusão de tarefas, taxa de atrasos etc.

### 9 de 16

## Página 7

### 3.3.4 Controle de Acesso e Permissões

Parte(s)

Interessada(s)

Administradores, Gestores

Motivadores Garantir que cada usuário acesse apenas as informações relevantes ao seu nível de responsabilidade.

Situação atual Uso de compartilhamento de arquivos e documentos sem restrições adequadas.

Solução ideal Um sistema com perfis de usuários, onde administradores possam definir permissões específicas para cada grupo ou usuário.

### 4. Objetivos de Negócio

Objetivo de negócio Descrição

Aumentar eficiência Reduzir o tempo gasto na gestão de tarefas e facilitar a comunicação

Reduzir atrasos Garantir acompanhamento efetivo por meio de alertas e visibilidade em tempo real

Melhorar controle gerencial

Disponibilizar relatórios e dashboards com dados atualizados automaticamente

### 5. Visão Geral do Produto

### 5.1. Perspectiva do Produto

O sistema será utilizado por todas as equipes para gerenciar suas tarefas e priorizar as demandas.

### 5.2. Características-Chave do Produto

Característica-chave Descrição Prioridade

### 10 de 16

## Página 8

Criação de tarefas Permite criar tarefas com prazos e responsáveis

Alta

Notificações Alertas sobre prazos e alterações

Alta

Relatórios Análise de produtividade Média

Filtros e buscas Ferramentas para localizar e organizar tarefas rapidamente

Média

### 5.2.1. Requisitos não Funcionais

Tipo Descrição Prioridade

Usabilidade Interface intuitiva Alta

Performance Tempo de resposta rápido Alta

Segurança Controle de acesso e proteção de dados sensíveis

Alta

Escalabilidade Capacidade de suportar aumento de usuário e tarefas sem perda de desempenho

Alta

Disponibilidade Sistema acessível em qualquer momento

Alta

Portabilidade Acesso por diferentes dispositivos e sistemas operacionais

Alta

Manutenibilidade Código modular e documentado para facilitar atualizaçõe

Alta

### 5.3. Suposições e Dependências

● O sistema será acessível via web, utilizando navegador moderno.

● Haverá integração com ferramentas já utilizadas pela empresa, como e-mail corporativo e calendário.

● Usuários terão acesso à internet para utilização contínua da solução.

### 5.4. Custos

● Custos com equipe de desenvolvimento.

### 11 de 16

## Página 9

● Custos com manutenção evolutiva e corretiva.

● Custo para ensinamento do sistema para os usuários.

● Possível aquisição de licenças de softwares complementar ou serviços de nuvens.

### 5.5. Outros Requisitos do Produto

### 5.5.1. Padrões e Normativos Aplicáveis

Padrão ou normativo

Descrição Acesso

LGPD(Lei Geral de

Proteção de Dados

Pessoais)

A coleta, o armazenamento e o tratamento de dados dos usuários devem estar em conformidade com a legislação vigente.

[referência externa]

AG21/

Normas de

Segurança da

Informação (ISO/IEC

27001)

O sistema deve adotar práticas e controles de segurança conforme os princípios estabelecidos por esta norma internacional.

[referência externa]

7001-information-security.h tml

Acessibilidade

(WCAG 2.1)

A interface do sistema deve atender aos critérios de acessibilidade para pessoas com deficiência.

[referência externa]

AG21/

Padrões de

Codificação Segura

(OWASP)

Devem ser seguidas as práticas de codificação segura para evitar vulnerabilidades comuns, como injeção de código e ataques XSS.

OWASP Secure Coding

Practices - Quick

Reference Guide | Secure

Coding Practices | OWASP

Foundation

### 12 de 16

## Página 10

Boas Práticas de

Usabilidade (Norma

ISO 9241-210)

O design da interface deve considerar a experiência do usuário, priorizando usabilidade e acessibilidade.

ISO 9241-210:2010 -

Ergonomics of human-system interaction

— Part 210:

Human-centred design for interactive systems

### 5.5.2. Requisitos da Solução

&lt;Define os requisitos necessários para a solução. Incluem os sistemas operacionais, SGBDs, memória, espaço em disco, processamento, dispositivos periféricos, softwares de terceiros, etc..

Utilize a tabela abaixo como modelo:&gt;

Tipo Descrição Quantidade

Memória (RAM) Memória necessária para execução do servidor de aplicação e banco de dados

Mínimo 8 GB

Processamento Núcleos de CPU para garantir desempenho em acessos simultâneos

Mínimo 4 núcleos

Espaço de

Armazenamento

Espaço para armazenar banco de dados, logs e arquivos temporários

Mínimo 100 GB SSD

Sistema Operacional Ambiente compatível com tecnologias web (Linux ou

Windows)

Ubuntu Server 20.04

ou superior ou

Windows Server

2019 ou superior

SGBD Sistema Gerenciador de

Banco de Dados relacional

PostgreSQL 13+ ou

MySQL 8+

Navegador Web Para acesso ao sistema por usuários finais

Chrome, firefox,

Edge(Todas as últimas versões)

### 13 de 16

## Página 11

Software de Terceiros Frameworks ou bibliotecas utilizadas no sistema

Node.js, React,

Express, etc

Conectividade Conexão de internet estável para acesso ao sistema

Mínimo 10 Mbps por usuário

Backup Ferramenta de backup automatizado e seguro

Backup diário automatizado

### 5.5.3. Requisitos de Documentação

Tipo Descrição Formato

Documentação

Técnica

Detalhamento da arquitetura do sistema,

APIs, banco de dados, segurança e instalação

PDF e repositório interno

Manual do Usuário Instruções passo a passo para uso do sistema, com imagens e exemplos

PDF e dentro do sistema

Guia de Instalação Procedimento para instalação e configuração do ambiente

PDF e repositório interno

FAQ e Suporte Perguntas frequentes e orientações de suporte técnico

Web (base de conhecimento)

Histórico de

Versões

Registro das alterações e melhorias realizadas nas versões do sistema

PDF e sistema de versionamento

Política de Backup e Recuperação

Diretrizes sobre frequência e procedimentos de backup, além do plano de recuperação

PDF e intranet da TI

### 5.6. Categorização do Projeto

### 14 de 16

## Página 12

Categoria Descrição

Mandatório Existe uma obrigatoriedade legal, onde os stakeholders está investindo neste projeto

Melhoria de

Serviço

O projeto não tem como objetivo aprimorar um sistema informatizado já existente, mas sim substituir métodos manuais.

Novo Produto O projeto visa o desenvolvimento de um sistema inédito para gerenciamento de tarefas. Atualmente, o processo é realizado de forma não informatizada, com uso de e-mails, planilhas e controle manual, o que compromete a eficiência das equipes.

O novo sistema irá informatizar este processo, oferecendo uma solução centralizada.

Exploratório .O projeto traz inovações para o ambiente interno, ele não envolve o uso de tecnologias inéditas ou desconhecidas pela empresa

### 5.7. Restrições

Tipo Nome Descrição

Tempo Prazo Final 12/12/2025

Técnica Tecnologias Permitidas O sistema deve ser desenvolvidas com tecnologias conhecidas

Legalidade LGPD O sistema deve estar em conformidade com Lei Geral de

Proteção de Dados

Orçamentária Limite de orçamento O custo total do projeto não pode ultrapassar o orçamento aprovado pela área financeira da empresa

### 5.8. Riscos

Nome do Risco Tipo do Risco Probabilidade Impacto

Atraso na entrega dos requisitos

Operacional Alta Alto

### 15 de 16

## Página 13

Falta de engajamento dos usuários

Administrativo Média Alto

Mudanças frequentes nas demandas

Gerencial Alta Médio

Incompatibilidade tecnológica

Técnico Média Alto

Orçamento inadequado Financeiro Baixa Alto

Perda de dados no desenvolvimento

Técnico Baixa Alto

Comunicação ineficaz entre equipes

Organizacional Média Médio

### 5.9. Documentos de Referência

Documento Descrição Acesso

Questionário para

Levantamento de

Requisito

São perguntas criadas para esclarecer o entendimento da equipe de desenvolvimento em relação aos stakeholders para o desenvolvimento do sistema

[referência externa]

rms/d/e/1FAIpQLScs8udR

7kkU9F---8EJ248zLIEiGItf

WyBdja-TQemgSqDGyQ/

viewform?usp=dialog

Norma ISO/IEC 27001 Norma internacional de segurança da informação

[referência externa]

27001-information-securit y.html

Lei Geral de Proteção de Dados (LGPD)

Legislação brasileira sobre proteção de dados pessoais

[referência externa]

Padrões de

Acessibilidade WCAG

2.1

Diretrizes para acessibilidade de conteúdo na web

[referência externa]

CAG21/

### 16 de 16
