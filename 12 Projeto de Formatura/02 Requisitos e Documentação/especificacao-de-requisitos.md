# Especificação de requisitos

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

SAÚDE E BEM-ESTAR

Especificação dos Requisitos de Software

Para Sistema Web Saúde e Bem-Estar

Versão 1.0Atualização: 07 de julho de 2026Identificador: SBE-SRS-001Autor técnico: Luis EduardoUso acadêmico, desenvolvimento, testes, implantação e operação

Escopo da versão 1.0

• Documento final baseado na estrutura RUP/SRS enviada, sem textos de orientação do template.

• Conteúdo alinhado ao projeto full stack: React/Vite/MUI, API Express e PostgreSQL.

• Sem senhas, tokens, URLs com credenciais ou segredos operacionais.

Histórico da Revisão

Versão

Descrição

Autor

07/07/2026

1.0

Criação da SRS final no modelo solicitado, com requisitos funcionais, não funcionais, interfaces, riscos e critérios de aceite.

Controle do Documento

Campo

Valor

Título

Especificação dos Requisitos de Software - Saúde e Bem-Estar

Projeto

Sistema Web Saúde e Bem-Estar

Identificador

SBE-SRS-001

Versão

1.0

07/07/2026

Autor técnico

Organização

Saúde e Bem-Estar

Tecnologias principais

Frontend React/Vite/MUI, backend Node.js/Express e PostgreSQL.

Restrição

Nenhum segredo, senha, token ou credencial é incluído neste documento.

Índice Analítico

Seções principais

Continuação

### 1. Introdução

### 3.6 Restrições de Design

### 1.1 Finalidade

### 3.7 Ajuda e Documentação

### 1.2 Escopo

### 3.8 Componentes Adquiridos

### 1.3 Definições, Acrônimos e Abreviações

### 3.9 Interfaces

### 1.4 Referências

3.10 Licenciamento

### 1.5 Visão Geral

3.11 Observações Legais

### 2. Descrição Geral

3.12 Padrões Aplicáveis

### 2.1 Perspectiva do Produto

### 4. Informações de Suporte

### 2.2 Funções do Produto

### 4.1 Rotas da Interface

### 2.3 Atores e Características dos Usuários

### 4.2 Catálogo da API

### 2.4 Restrições, Suposições e Dependências

### 4.3 Modelo de Dados

### 3. Requisitos Específicos

### 4.4 Configuração por Ambiente

### 3.1 Funcionalidade

### 4.5 Regras de Negócio

### 3.2 Usabilidade

### 4.6 Rastreabilidade e Verificação

### 3.3 Confiabilidade

### 4.7 Riscos e Limitações

### 3.4 Desempenho

### 4.8 Critérios de Aceite

### 3.5 Suportabilidade

### 1. Introdução

### 1.1 Finalidade

Esta Especificação dos Requisitos de Software descreve o comportamento externo, as restrições, as interfaces, os requisitos funcionais, os requisitos não funcionais e os critérios de verificação do Sistema Web Saúde e Bem-Estar. O documento serve como referência para avaliação acadêmica, desenvolvimento, testes, implantação e operação da versão 1.0.

### 1.2 Escopo

O Saúde e Bem-Estar é uma aplicação web full stack para organização da rotina saudável do usuário. A plataforma centraliza hábitos, refeições, treinos, hidratação, agenda, notificações, exportações, conta, segurança e administração em um painel integrado.

Incluído: aplicação web responsiva, API REST, PostgreSQL, autenticação JWT com refresh cookie HttpOnly, CRUDs de rotina, relatórios CSV/PDF, notificações, painel administrativo, health/readiness e jobs internos.

Incluído com limitação: fluxos dependentes de e-mail ficam condicionados à configuração SMTP.

Excluído: aplicativo móvel nativo, cobrança real por gateway, prontuário, prescrição clínica, integração com wearables, segundo fator operacional e certificação jurídica integral.

Aviso de escopo

• A plataforma auxilia organização pessoal e constância. Ela não substitui orientação médica, nutricional ou profissional.

### 1.3 Definições, Acrônimos e Abreviações

Termo

Definição

API

Interface HTTP exposta pelo backend.

CRUD

Operações de criação, leitura, atualização e exclusão.

JWT

Token assinado usado como access token curto.

Refresh token

Token opaco, rotativo e armazenado em cookie HttpOnly.

Step-up

Confirmação recente de senha administrativa para ação crítica.

OpenAPI

Contrato formal da API no arquivo backend/openapi.json.

Vercel

Plataforma de hospedagem do frontend, backend e crons.

Neon

Serviço PostgreSQL gerenciado usado em produção.

LGPD

Lei Geral de Proteção de Dados Pessoais.

SRS

Especificação de Requisitos de Software.

### 1.4 Referências

Referência

Uso no documento

README.md

Configuração, arquitetura, segurança, produção e gates.

STABILIZATION_REPORT.md

Evidências de estabilização e pré-deploy.

backend/openapi.json

Contrato OpenAPI da API REST.

backend/src/database/migrations/001 a 005

Histórico canônico de schema.

backend/src/database/schema-contract.js

Contrato de tabelas essenciais e migration mais recente.

compose.yaml, backend/vercel.json, frontend/vercel.json

Infraestrutura local e produção.

### 1.5 Visão Geral

A seção 2 apresenta a visão geral do produto, atores, ambiente e dependências. A seção 3 descreve requisitos específicos conforme a estrutura do template RUP/SRS. A seção 4 consolida informações de suporte, rotas, API, dados, regras de negócio, riscos, verificação e critérios de aceite.

### 2. Descrição Geral

### 2.1 Perspectiva do Produto

A solução segue arquitetura cliente-servidor. O navegador executa uma SPA React hospedada na Vercel. A SPA consome uma API REST Express em Node.js 22.x. A API aplica autenticação, autorização, validações, regras de negócio e persistência em PostgreSQL. Jobs internos executam lembretes, retenção e purge administrativo.

Camada

Responsabilidade

Tecnologias

Apresentação

Landing pública, autenticação, dashboard, rotas protegidas, tema claro/escuro e responsividade.

React, Vite, TypeScript, MUI, React Router

Aplicação cliente

Estado remoto, adapters HTTP, DTOs gerados e access token em memória.

TanStack React Query, serviços, mapeadores

API e domínio

Rotas, controllers, services, repositories, validators, resposta padronizada e requestId.

Node.js 22.x, Express 5

Persistência e segurança

Dados relacionais, refresh tokens, rate limit, auditoria, hash de senha e migrations.

PostgreSQL, Argon2id, JWT, cookies HttpOnly

Operação

Deploy, crons, health/readiness, gates e ambiente local.

Vercel, Neon, Docker, Mailpit

### 2.2 Funções do Produto

Apresentar proposta pública e conduzir visitante ao cadastro ou login.

Autenticar usuários com sessão revogável e refresh token seguro.

Gerenciar hábitos, refeições, treinos, hidratação e agenda com isolamento por titular.

Consolidar indicadores do dia e gerar notificações/lembretes.

Exportar dados pessoais em CSV e PDF.

Gerenciar perfil, senha, sessões, preferências, plano simulado, faturas e exclusão de conta.

Operar painel administrativo com usuários, step-up, auditoria, manutenção e financeiro simulado.

Fornecer health, readiness, jobs protegidos e evidências para operação.

### 2.3 Atores e Características dos Usuários

Ator

Responsabilidade

Visitante

Acessar landing, cadastrar-se, autenticar-se e solicitar recuperação de senha.

Usuário autenticado

Gerenciar dados próprios de rotina, preferências, relatórios, segurança e conta.

Administrador

Operar painel administrativo, usuários, auditoria, manutenção e financeiro simulado.

Job Vercel

Executar lembretes, retenção de segurança e purge administrativo por endpoint interno protegido.

Operador técnico

Configurar ambiente, executar migrations, validar health/readiness e gates de qualidade.

### 2.4 Restrições, Suposições e Dependências

O frontend de produção exige VITE_API_BASE_URL absoluto e compatível com o backend publicado.

A API de produção exige DATABASE_URL, JWT_SECRET, CORS explícito, URLs públicas e conexão PostgreSQL com SSL.

SMTP é opcional no boot, mas fluxos de e-mail dependem de configuração completa.

Jobs internos exigem segredo operacional, rate limit e proteção própria.

Testes destrutivos devem usar banco local ou ambiente preview isolado, nunca produção.

Planos e faturas são simulação acadêmica, sem cobrança real.

### 3. Requisitos Específicos

Os requisitos foram organizados por domínio funcional, mantendo linguagem verificável. Cada requisito deve poder ser validado por tela, rota HTTP, dado persistido, script, teste ou arquivo de configuração.

### 3.1 Funcionalidade

### 3.1.1 Portal público e preferência visual

ID

Título

Descrição verificável

RF-PUB-001

Portal público

A landing page deve apresentar a proposta de organização de rotina saudável, recursos principais, plano simulado e chamadas para cadastro ou login.

RF-PUB-002

Tema visual

O sistema deve alternar entre tema claro e escuro mantendo legibilidade, contraste e persistência de preferência.

### 3.1.2 Autenticação e recuperação de acesso

ID

Título

Descrição verificável

RF-AUT-001

Cadastro

O visitante deve criar conta informando dados válidos e receber sessão inicial.

RF-AUT-002

Login

O usuário deve autenticar por e-mail e senha, com registro de tentativa e sessão auditável.

RF-AUT-003

Sessão

A aplicação deve restaurar sessão por refresh cookie HttpOnly e access token curto em memória.

RF-AUT-004

Logout

O usuário deve encerrar a sessão atual com revogação do refresh token.

RF-AUT-005

Recuperação

O usuário deve solicitar recuperação de senha quando o serviço de e-mail estiver configurado.

RF-AUT-006

Redefinição/Confirmação

O sistema deve aceitar token válido para redefinir senha ou confirmar troca de e-mail.

### 3.1.3 Dashboard

ID

Título

Descrição verificável

RF-DASH-001

Resumo diário

O dashboard deve consolidar hábitos, refeições, treinos, hidratação, agenda e indicadores do dia.

RF-DASH-002

Acesso protegido

Rotas privadas devem bloquear visitante e redirecionar conforme papel do usuário.

### 3.1.4 Rotina pessoal

ID

Título

Descrição verificável

RF-HAB-001

Hábitos

O usuário deve listar, criar, editar e remover hábitos próprios.

RF-REF-001

Refeições

O usuário deve listar, criar, editar e remover refeições com dados nutricionais autodeclarados.

RF-TRN-001

Treinos

O usuário deve listar, criar, editar e remover treinos com tipo, duração, intensidade e data.

RF-HID-001

Hidratação

O usuário deve consultar consumo diário, registrar água, alterar meta e remover registros.

RF-AGE-001

Agenda

O usuário deve listar, criar, editar e remover eventos de agenda próprios.

### 3.1.5 Notificações e lembretes

ID

Título

Descrição verificável

RF-NOT-001

Listagem

O usuário deve listar notificações e visualizar resumo de pendências.

RF-NOT-002

Leitura

O usuário deve marcar uma ou todas as notificações como lidas.

RF-NOT-003

Limpeza

O usuário deve limpar notificações lidas sem afetar registros não lidos.

RF-NOT-004

Jobs

Jobs internos devem gerar lembretes e rotinas de retenção de forma protegida.

### 3.1.6 Exportação

ID

Título

Descrição verificável

RF-EXP-001

CSV

O usuário deve exportar dados pessoais em CSV com neutralização de fórmulas.

RF-EXP-002

PDF

O usuário deve baixar relatório em PDF com dados próprios de rotina.

### 3.1.7 Conta, segurança e plano simulado

ID

Título

Descrição verificável

RF-CON-001

Conta consolidada

A tela de conta deve reunir perfil, preferências, sessões, logins, plano, faturas e exclusão de conta.

RF-CON-002

Perfil

O usuário deve atualizar dados básicos do perfil.

RF-CON-003

E-mail e senha

O usuário deve solicitar troca de e-mail e alterar senha autenticada.

RF-CON-004

Sessões

O usuário deve listar sessões, encerrar uma sessão e encerrar demais sessões.

RF-CON-005

Histórico

O usuário deve limpar histórico de logins e faturas quando permitido.

RF-CON-006

Plano

O usuário deve simular upgrade ou cancelamento de plano, sem cobrança real.

RF-CON-007

Exclusão

O usuário deve solicitar exclusão da conta e dos dados associados conforme retenção prevista.

### 3.1.8 Administração

ID

Título

Descrição verificável

RF-ADM-001

Resumo

Administrador deve visualizar indicadores, alertas e eventos administrativos recentes.

RF-ADM-002

Usuários

Administrador deve listar, selecionar, detalhar e diagnosticar usuários.

RF-ADM-003

Step-up

Ações críticas devem exigir confirmação recente de senha administrativa.

RF-ADM-004

Papel/status

Administrador deve alterar papel e status com motivo, auditoria e regras de proteção do último admin.

RF-ADM-005

Sessões e senha

Administrador deve revogar sessões e resetar senha de usuário quando autorizado.

RF-ADM-006

Manutenção

Administrador deve executar preflight e limpezas transacionais de dados selecionados.

RF-ADM-007

Financeiro simulado

Administrador deve alterar plano e status de faturas simuladas.

RF-ADM-008

Auditoria

Administrador deve consultar e exportar auditoria administrativa.

### 3.1.9 Operação

ID

Título

Descrição verificável

RF-OPS-001

Health

A API deve expor health check simples.

RF-OPS-002

Readiness

A API deve expor readiness dependente de banco, schema essencial e migration mais recente.

RF-OPS-003

Jobs internos

Rotas de jobs internos devem exigir segredo operacional e rate limit.

### 3.2 Usabilidade

A aplicação deve ser simples de operar por usuários não técnicos. As telas devem apresentar feedback visual, mensagens claras em português do Brasil, estado vazio, carregamento, erro, sucesso e confirmação para ações destrutivas. A navegação deve funcionar em desktop e dispositivos móveis.

ID

Requisito

US-001

Usuário novo deve conseguir cadastrar, entrar e localizar as áreas principais sem treinamento formal.

US-002

Formulários devem indicar campos obrigatórios, erros de validação e ações concluídas.

US-003

Tabelas e listas devem permitir leitura confortável, paginação e ação clara para editar/remover/limpar quando existir.

US-004

Tema claro/escuro deve manter contraste, foco visível e legibilidade em inputs, cards, menus e modais.

### 3.3 Confiabilidade

A confiabilidade é apoiada por validação de sessão, migrations, readiness, transações no banco, rate limit persistente, revogação de sessões e jobs protegidos. A versão 1.0 não declara SLA formal.

ID

Requisito

CF-001

A API só deve retornar readiness positiva quando banco e schema essencial estiverem disponíveis.

CF-002

Ações críticas devem ser transacionais e auditadas.

CF-003

Reutilização de refresh token revogado deve ser tratada como risco de sessão.

CF-004

Falha em serviço de e-mail não deve impedir o boot quando SMTP for opcional.

### 3.4 Desempenho

O desempenho deve priorizar carregamento inicial controlado, rotas lazy, bundle dentro do orçamento, paginação e limites nas listagens e exportações.

ID

Requisito

DP-001

O frontend deve usar divisão de rotas para evitar bundle inicial excessivo.

DP-002

Listagens administrativas e de usuário devem usar paginação e filtros.

DP-003

Exportações devem aplicar limites e processamento seguro para não degradar a API.

DP-004

Mocks de desenvolvimento não devem entrar no build de produção.

### 3.5 Suportabilidade

O projeto deve permanecer fácil de manter, testar e operar. A separação por domínio no backend e por features no frontend deve ser preservada.

ID

Requisito

SP-001

Backend deve manter camadas de rotas, controllers, services, repositories, models e validators.

SP-002

Frontend deve manter features, providers, services, adapters, componentes compartilhados e tipos gerados.

SP-003

O contrato OpenAPI deve ser a fonte de integração entre backend e frontend.

SP-004

Migrations, doctors, smokes, lint, typecheck e builds devem compor os gates de manutenção.

### 3.6 Restrições de Design

Frontend deve permanecer SPA React/Vite com TypeScript, MUI, rotas lazy e componentes compartilhados.

Backend deve permanecer Node.js/Express modular por domínio e resposta JSON padronizada.

PostgreSQL é a fonte operacional de dados e migrations.

Access token não deve ser persistido no navegador; refresh token deve permanecer em cookie HttpOnly.

Deploy deve continuar dividido entre frontend e backend Vercel.

### 3.7 Requisitos de Sistema de Ajuda e de Documentação de Usuário On-line

A versão 1.0 não possui central de ajuda independente. O suporte ao usuário ocorre por rótulos, textos auxiliares, mensagens de validação, toasts, estados de interface, confirmações de ação e documentação técnica do repositório.

### 3.8 Componentes Adquiridos

Não foram identificados componentes comerciais adquiridos. A solução utiliza dependências open source declaradas nos manifests e serviços de infraestrutura dos provedores configurados.

Grupo

Componentes principais

Uso

Frontend

react, vite, typescript, MUI, react-router-dom, @tanstack/react-query, dayjs

SPA, interface, rotas, estado remoto e datas.

Backend

express, pg, jsonwebtoken, argon2, bcrypt, nodemailer, pdfkit, json2csv, helmet, cors

API, segurança, banco, e-mail opcional e exportações.

Qualidade

vitest, testing-library, playwright, eslint, openapi-ts

Testes, lint, tipos, responsividade e contratos.

Infraestrutura

Vercel, Neon, Docker, Mailpit

Deploy, banco gerenciado e ambiente local.

### 3.9 Interfaces

### 3.9.1 Interfaces do Usuário

As interfaces são telas web responsivas para visitante, usuário autenticado e administrador. Devem contemplar formulários, cards, tabelas, modais, menus, feedbacks e downloads.

### 3.9.2 Interfaces de Hardware

O sistema não depende de hardware específico. Requer navegador moderno em desktop, notebook, tablet ou smartphone com acesso à internet.

### 3.9.3 Interfaces de Software

Interface

Descrição

API REST

Rotas sob /api/v1 com JSON UTF-8 e envelope de resposta.

PostgreSQL

Persistência relacional local ou gerenciada com migrations.

SMTP opcional

Envio de recuperação, confirmação e reset administrativo quando configurado.

OpenAPI

Contrato da API usado para validação e geração de tipos.

Jobs Vercel

Rotas internas protegidas por segredo operacional.

### 3.9.4 Interfaces de Comunicação

Em produção, a comunicação deve ocorrer por HTTPS, JSON UTF-8, CORS explícito, access token, refresh cookie HttpOnly e conexão PostgreSQL com TLS. Em ambiente local, a API usa porta 3006 e serviços de apoio via Docker.

3.10 Requisitos de Licenciamento

O repositório não declara licença própria no nível raiz. Dependências de terceiros mantêm suas licenças conforme manifests e lockfiles. Provedores como Vercel e Neon seguem seus próprios termos de uso.

3.11 Observações Legais, de Copyright e Outras

O produto manipula dados pessoais e informações autodeclaradas de rotina e bem-estar. A LGPD é referência obrigatória para coleta, tratamento, retenção e exclusão, mas esta SRS não declara conformidade jurídica integral. O sistema não deve ser apresentado como solução médica, prontuário, prescrição, diagnóstico ou aconselhamento clínico.

3.12 Padrões Aplicáveis

Padrão

Aplicação

ISO/IEC/IEEE 29148:2018

Referência para requisitos verificáveis.

WCAG 2.2 AA

Meta de acessibilidade e contraste.

OWASP ASVS

Referência de controles de segurança.

LGPD

Referência legal brasileira para dados pessoais.

3.13 Requisitos Não Funcionais Consolidados

ID

Categoria

Requisito

RNF-SEG-001

Segurança

Access token deve ficar em memória; refresh token deve ser opaco, rotativo e armazenado apenas em cookie HttpOnly.

RNF-SEG-002

Segurança

Senhas novas devem usar hash forte; credenciais e tokens nunca devem ser registrados em logs ou documentos.

RNF-SEG-003

Segurança

Operações administrativas críticas devem validar papel atual no banco e exigir X-Admin-Step-Up.

RNF-SEG-004

Segurança

Rate limits sensíveis devem ser persistidos de forma atômica no PostgreSQL.

RNF-PRV-001

Privacidade

Dados pessoais devem permanecer isolados por usuario_id e removidos em cascata quando aplicável.

RNF-API-001

API

Erros devem usar envelope com sucesso=false, código, mensagem, detalhes e requestId.

RNF-API-002

API

OpenAPI deve permanecer sincronizado com rotas Express e tipos do frontend.

RNF-USA-001

Usabilidade

Interface em português do Brasil, responsiva, com estados de carregamento, vazio, erro e sucesso.

RNF-ACE-001

Acessibilidade

Controles devem ter nome acessível, foco por teclado, contraste adequado e ARIA quando aplicável.

RNF-DES-001

Desempenho

Listagens e exportações devem usar paginação, limites e budgets de bundle.

RNF-CON-001

Confiabilidade

Readiness só deve ficar verde com PostgreSQL acessível, schema essencial e migration mais recente.

RNF-CON-002

Confiabilidade

Jobs e manutenções críticas devem usar transação, advisory lock e rollback em divergência.

RNF-OPS-001

Operação

Produção deve usar Node.js 22.x, frontend e backend Vercel separados e PostgreSQL com SSL.

RNF-OPS-002

Operação

SMTP é opcional no boot; fluxos dependentes de e-mail devem ficar declarados como limitados quando ausente.

RNF-MAN-001

Manutenibilidade

Backend deve manter organização por domínio: rotas, controllers, services, repositories, models e validators.

RNF-MAN-002

Manutenibilidade

Frontend deve manter rotas lazy, UI compartilhada, adapters HTTP, React Query e tipos gerados.

RNF-VER-001

Verificação

Gates devem cobrir typecheck, lint, testes, build, segurança, OpenAPI, bundle e responsividade.

RNF-LEG-001

Legal

O produto deve ser apresentado como organização pessoal de bem-estar, não como sistema médico.

### 4. Informações de Suporte

### 4.1 Catálogo de Rotas da Interface

Rota

Acesso

Tela

Comportamento

/

Visitante

Landing page

Apresenta proposta, recursos, plano simulado e chamadas de cadastro/login.

/login

Visitante

Login

Autentica por e-mail e senha.

/cadastro

Visitante

Cadastro

Cria conta e inicia sessão.

/confirmar-email

Token

Confirmação de e-mail

Confirma solicitação de troca de e-mail por token válido.

/reset-password

Token

Redefinição de senha

Permite definir nova senha por token válido.

/app

Autenticado

Layout protegido

Container do dashboard e redirecionamento.

/app/inicio

Autenticado

Início

Resumo diário, atalhos e próximos eventos.

/app/habitos

Autenticado

Hábitos

CRUD de hábitos do titular.

/app/refeicoes

Autenticado

Refeições

CRUD de refeições do titular.

/app/treinos

Autenticado

Treinos

CRUD de treinos do titular.

/app/hidratacao

Autenticado

Hidratação

Registros de água e meta diária.

/app/agenda

Autenticado

Agenda

CRUD de eventos do titular.

/app/notificacoes

Autenticado

Notificações

Lista, resumo, leitura e limpeza de notificações.

/app/exportar

Autenticado

Exportação

Downloads CSV e PDF.

/app/conta

Autenticado

Conta

Perfil, segurança, sessões, notificações, plano e dados.

/app/admin

Administrador

Administração

Usuários, step-up, auditoria, financeiro simulado e manutenção.

### 4.2 Catálogo da API

Método

Caminho

Autenticação

Módulo

POST

/admin/administradores/convidar

Access token

Administração

GET

/admin/auditoria

Access token

Administração

GET

/admin/auditoria/exportar

Access token

Administração

PUT

/admin/faturas/{id}/status

Access token

Administração

GET

/admin/resumo

Access token

Administração

POST

/admin/step-up/confirmar-senha

Access token

Administração

GET

/admin/usuarios

Access token

Administração

DELETE

/admin/usuarios/{id}

Access token

Administração

GET

/admin/usuarios/{id}

Access token

Administração

GET

/admin/usuarios/{id}/diagnostico

Access token

Administração

POST

/admin/usuarios/{id}/manutencao/limpeza-dados

Access token

Administração

DELETE

/admin/usuarios/{id}/manutencao/logins

Access token

Administração

DELETE

/admin/usuarios/{id}/manutencao/notificacoes/lidas

Access token

Administração

PUT

/admin/usuarios/{id}/manutencao/notificacoes/marcar-lidas

Access token

Administração

POST

/admin/usuarios/{id}/manutencao/preflight

Access token

Administração

DELETE

/admin/usuarios/{id}/manutencao/sessoes-revogadas

Access token

Administração

PUT

/admin/usuarios/{id}/papel

Access token

Administração

PUT

/admin/usuarios/{id}/plano

Access token

Administração

POST

/admin/usuarios/{id}/resetar-senha

Access token

Administração

POST

/admin/usuarios/{id}/restaurar

Access token

Administração

POST

/admin/usuarios/{id}/sessoes/revogar-todas

Access token

Administração

PUT

/admin/usuarios/{id}/status

Access token

Administração

POST

/autenticacao/cadastro

Público/cookie

Autenticação

POST

/autenticacao/confirmar-email

Público/cookie

Autenticação

POST

/autenticacao/esqueci-senha

Público/cookie

Autenticação

GET

/autenticacao/eu

Access token

Autenticação

POST

/autenticacao/login

Público/cookie

Autenticação

POST

/autenticacao/logout

Access token

Autenticação

POST

/autenticacao/redefinir-senha

Público/cookie

Autenticação

POST

/autenticacao/refresh

Público/cookie

Autenticação

DELETE

/conta

Access token

Conta

GET

/conta

Access token

Conta

PUT

/conta/email

Access token

Conta

DELETE

/conta/faturas

Access token

Conta

GET

/conta/faturas/{id}/pdf

Access token

Conta

PUT

/conta/notificacoes

Access token

Conta

PUT

/conta/perfil

Access token

Conta

POST

/conta/plano/cancelar

Access token

Conta

POST

/conta/plano/upgrade

Access token

Conta

DELETE

/conta/seguranca/logins

Access token

Conta

POST

/conta/seguranca/senha

Access token

Conta

DELETE

/conta/sessoes

Access token

Conta

GET

/conta/sessoes

Access token

Conta

DELETE

/conta/sessoes/{id}

Access token

Conta

GET

/exportacao/csv

Access token

Exportação

GET

/exportacao/pdf

Access token

Exportação

GET

/hidratacao

Access token

Hidratação

POST

/hidratacao

Access token

Hidratação

PUT

/hidratacao/meta

Access token

Hidratação

DELETE

/hidratacao/{id}

Access token

Hidratação

GET

/interno/jobs/admin-soft-delete-purge

CRON_SECRET

Jobs internos

POST

/interno/jobs/admin-soft-delete-purge

CRON_SECRET

Jobs internos

GET

/interno/jobs/notificacoes

CRON_SECRET

Jobs internos

POST

/interno/jobs/notificacoes

CRON_SECRET

Jobs internos

GET

/interno/jobs/security-retention

CRON_SECRET

Jobs internos

POST

/interno/jobs/security-retention

CRON_SECRET

Jobs internos

GET

/notificacoes

Access token

Notificações

DELETE

/notificacoes/lidas

Access token

Notificações

PUT

/notificacoes/lidas

Access token

Notificações

GET

/notificacoes/resumo

Access token

Notificações

PUT

/notificacoes/{id}/lida

Access token

Notificações

### 4.3 Modelo de Dados

A versão atual usa PostgreSQL com 20 tabelas essenciais. O schema pronto depende das migrations 001 a 005 e da presença das tabelas abaixo.

Tabela

Finalidade

usuarios

Identidade, contato, papel, status e preferências básicas.

tokens_redefinicao_senha

Tokens hash de recuperação de senha.

tokens_confirmacao_email

Tokens hash de confirmação de novo e-mail.

sessoes_usuario

Sessões auditáveis e revogáveis.

auth_refresh_tokens

Refresh tokens opacos, família, rotação e revogação.

auditoria_login

Eventos e tentativas de login.

rate_limit_buckets

Balde atômico de rate limits.

habitos

Hábitos cadastrados pelo titular.

treinos

Registros de treino.

refeicoes

Registros de refeições.

hidratacao_diaria

Estado agregado diário de hidratação.

hidratacao_logs

Eventos individuais de consumo de água.

agenda_eventos

Eventos de agenda do titular.

notificacoes

Notificações de domínio e lembretes.

conta_planos

Plano simulado do usuário.

conta_preferencias_notificacao

Preferências de canais e lembretes.

cobranca_perfis

Perfil de cobrança simulado.

cobranca_faturas

Faturas simuladas e PDFs.

auditoria_admin

Eventos administrativos com ator, alvo e motivo.

admin_step_up_tokens

Janelas temporárias de confirmação de senha administrativa.

### 4.4 Configuração por Ambiente

Componente

Variáveis

Sensível

Finalidade

Backend

NODE_ENV, PORT, TRUST_PROXY

Não

Runtime, porta e proxy reverso.

Backend

DATABASE_URL

Sim

Conexão PostgreSQL pooled/SSL.

Backend

JWT_SECRET

Sim

Assinatura do access token.

Backend

APP_URL, FRONTEND_URL, CORS_ORIGINS

Parcial

URLs públicas e origens permitidas.

Backend

CRON_SECRET

Sim

Proteção dos jobs internos.

Backend

EMAIL_* e RESET_PASSWORD_URL

Parcial/Sim

SMTP opcional para fluxos de e-mail.

Backend

BILLING_MODE

Não

Modo de billing simulado/desabilitado.

Frontend

VITE_API_BASE_URL

Não

URL pública da API.

Frontend

VITE_SUPPORT_EMAIL

Não

Canal de suporte exibível.

Local

compose.yaml

Não

PostgreSQL e Mailpit locais.

### 4.5 Regras de Negócio

ID

Regra

RB-001

O sistema organiza rotina e bem-estar autodeclarado; não substitui orientação médica, nutricional ou profissional.

RB-002

Usuário comum só acessa dados vinculados ao próprio usuario_id.

RB-003

Administrador só executa ação crítica com papel atual validado no banco e step-up vigente.

RB-004

O sistema deve impedir ação que deixe a plataforma sem administrador ativo.

RB-005

Conta bloqueada, excluída ou com sessão revogada não deve acessar área protegida.

RB-006

Plano e faturas são simulação acadêmica; não há gateway, boleto real, cartão, webhook ou conciliação.

RB-007

CSV exportado deve neutralizar valores que iniciem fórmula em planilhas.

RB-008

Jobs internos exigem segredo operacional e não podem ser acionados como função comum do usuário.

### 4.6 Rastreabilidade e Verificação

Área

Evidência esperada

Resultado de aceite

OpenAPI

Executar validação do contrato da API.

Contrato válido e coerente com as rotas Express.

Banco

Aplicar migrations e consultar readiness.

Schema essencial presente e migration mais recente reconhecida.

Autenticação

Login, refresh, reload e logout.

Access token em memória, refresh cookie HttpOnly e sessão revogável.

Admin

Ação crítica sem step-up e depois com step-up.

Primeira tentativa bloqueada; segunda executa e audita.

Exportação

Baixar CSV e PDF.

Arquivos gerados com headers corretos e dados do titular.

Frontend

Typecheck, lint, testes, build e responsividade.

Gates verdes sem mocks de desenvolvimento no build.

Documento

Abrir DOCX e verificar estrutura.

Documento sem instruções do template, sem corrupção e sem segredos.

### 4.7 Riscos e Limitações

Item

Estado

Impacto

Tratamento

SMTP real

Fora do escopo do deploy atual

Recuperação, confirmação de e-mail e reset administrativo dependem de provedor configurado.

Documentar dependência e repetir smokes após configurar SMTP.

Billing

Simulado

Pode gerar interpretação incorreta de cobrança real.

Apresentar como recurso acadêmico e simulado.

Conformidade LGPD

Referência, não certificação

Risco de declarar conformidade integral sem base jurídica completa.

Manter avisos e não usar linguagem de certificação.

Cliente móvel

Não implementado

O escopo cobre navegador responsivo, não app nativo.

Manter fora da versão 1.0.

Segundo fator

Não operacional

Não existe fluxo 2FA ativo na versão atual.

Não declarar como funcionalidade entregue.

### 4.8 Critérios de Aceite

DOCX editável abre sem reparo ou aviso de corrupção.

Documento usa a estrutura solicitada do template SRS/RUP e remove orientações/placeholder do modelo.

Escopo, atores, requisitos, interfaces, dados, configuração, riscos e aceite estão preenchidos.

Nenhum segredo, token, senha, URL com credencial ou chave operacional é incluído.

Limitações de SMTP, billing simulado, cliente móvel, segundo fator, licença e conformidade legal estão explícitas.

Toda funcionalidade declarada é verificável por tela, rota, dado persistido, script, teste ou arquivo do repositório.

### 4.9 Conclusão

A versão 1.0 do Saúde e Bem-Estar possui requisitos suficientes para orientar desenvolvimento, validação acadêmica, operação inicial e evolução controlada. O documento consolida o sistema como plataforma web de organização pessoal de bem-estar, deixando claros os limites da versão e evitando confusão com sistema médico ou cobrança real.
