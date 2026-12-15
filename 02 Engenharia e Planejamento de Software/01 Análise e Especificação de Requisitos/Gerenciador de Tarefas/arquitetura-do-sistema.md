# Arquitetura do sistema

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

## Página 1

Documento de Arquitetura de

Software - Gerenciador de Tarefas

### 1. Introdução

### 1.1 Propósito

Este documento descreve a arquitetura do software do sistema de Gerenciamento de

Tarefas, detalhando sua estrutura modular, camadas e tecnologias utilizadas.

### 1.2 Escopo

O sistema será baseado em uma arquitetura web moderna e responsiva, permitindo o gerenciamento completo de tarefas, listas, projetos e colaboração entre usuários.

### 1.3 Definições e Acrônimos

CRUD: Create, Read, Update, Delete

JWT: JSON Web Token

REST: Representational State Transfer

MVC: Model-View-Controller

### 1.4 Referências

Padrões de arquitetura RESTful, princípios SOLID, práticas ágeis de desenvolvimento, e guidelines de UX/UI modernas.

### 2. Arquitetura do Sistema

### 2.1 Modelo Arquitetural

O sistema será construído com base em uma arquitetura modular utilizando o padrão

MVC e componentes desacoplados, visando alta coesão e baixo acoplamento.

### 2.2 Camadas do Sistema

- Front-end: Interface do usuário (React.js com Vite)

- Back-end: Lógica de negócios e APIs (Node.js com Express)

- Banco de Dados: PostgreSQL para dados persistentes, Redis para sessões e cache

- Serviços Externos: Integração com Google Calendar, notificações push, e serviços de email

### 2.3 Diagrama de Arquitetura

## Página 2

### 3. Módulos e Responsabilidades

### 3.1 Módulo de Usuários

Gerencia autenticação, cadastro e perfis de usuários.

### 3.2 Módulo de Tarefas

Responsável por criação, edição, exclusão e visualização de tarefas. Suporta subtarefas e etiquetas.

### 3.3 Módulo de Projetos

Agrupa tarefas por projetos, permitindo organização temática e por escopo.

### 3.4 Módulo de Colaboração

Permite múltiplos usuários colaborarem em tarefas e projetos com permissões distintas.

### 3.5 Módulo de Notificações

Envia alertas sobre prazos, atribuições e atualizações de tarefas.

### 3.6 Módulo de Comentários

Gerencia interações textuais entre usuários dentro de tarefas.

### 3.7 Módulo de Anexos

Permite upload e visualização de arquivos relacionados a tarefas e projetos.

### 3.8 Módulo de Relatórios

## Página 3

Gera métricas e estatísticas sobre produtividade, progresso e uso do sistema.

### 4. Tecnologias Utilizadas

### 4.1 Front-end

React.js, Redux para gerenciamento de estado, TailwindCSS para UI responsiva.

### 4.2 Back-end

Node.js com Express, autenticação JWT, validação com Joi.

### 4.3 Banco de Dados

PostgreSQL com Sequelize ORM para modelagem relacional.

### 4.4 Integrações

Notificações com Firebase Cloud Messaging, uploads via Cloudinary, integração com

Google Calendar.

### 5. Fluxo de Comunicação

### 5.1 Comunicação entre Módulos

A comunicação entre os microserviços ocorre via API RESTful, utilizando JSON sobre

HTTP.

### 5.2 Comunicação com Serviços Externos

Integrações com serviços externos utilizam Webhooks, APIs públicas e autenticação

OAuth 2.0.

### 6. Considerações Finais

### 6.1 Riscos e Desafios

Gerenciamento de concorrência, sincronização em tempo real e segurança de dados de usuários são desafios críticos.

### 6.2 Expansões Futuras

Planeja-se suporte offline, dashboard com gráficos interativos, e integrações com serviços de produtividade como Notion e Trello.
