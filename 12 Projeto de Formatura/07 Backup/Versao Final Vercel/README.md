# Saúde e Bem-Estar

Aplicação web full stack desenvolvida como projeto final do curso Técnico em Desenvolvimento de Sistemas. Esta versão representa a entrega preparada para Vercel, com frontend React/Vite, API Express, banco PostgreSQL, contrato OpenAPI, migrations versionadas, gates de qualidade e documentação de produção.

![Status](https://img.shields.io/badge/status-produ%C3%A7%C3%A3o_aprovada-16a34a)
![Uso Acadêmico](https://img.shields.io/badge/uso-acad%C3%AAmico-f59e0b)
![Frontend](https://img.shields.io/badge/frontend-React%2019%20%7C%20Vite%20%7C%20TypeScript-2563eb)
![Backend](https://img.shields.io/badge/backend-Express%20%7C%20PostgreSQL%20%7C%20OpenAPI-0f766e)
![Deploy](https://img.shields.io/badge/deploy-Vercel%20%7C%20Neon-7c3aed)

**Projeto online:** `https://saudeebemestar-luis-senacdf-fronten.vercel.app/`

## Sumário

- [Visão geral](#visão-geral)
- [Identificação acadêmica](#identificação-acadêmica)
- [Ambientes publicados](#ambientes-publicados)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Stack técnica](#stack-técnica)
- [Configuração local](#configuração-local)
- [Banco de dados](#banco-de-dados)
- [API, segurança e contrato](#api-segurança-e-contrato)
- [Deploy na Vercel](#deploy-na-vercel)
- [Qualidade e gates](#qualidade-e-gates)
- [Organização de pastas](#organização-de-pastas)
- [Roadmap operacional](#roadmap-operacional)
- [Créditos](#créditos)

## Visão geral

O **Saúde e Bem-Estar** centraliza a rotina de saúde do usuário em uma plataforma única. A aplicação reúne hábitos, treinos, refeições, hidratação, agenda, notificações, relatórios, conta, sessões, planos e painel administrativo.

Esta pasta contém a versão final preparada para execução local com Docker Compose e publicação em dois projetos Vercel separados: um para o frontend e outro para o backend. O backend usa PostgreSQL, migrations numeradas, health checks, jobs internos e contrato OpenAPI. O frontend consome a API por `/api/v1`, gera tipos a partir do OpenAPI e possui gates de build, lint, testes, bundle e responsividade.

## Identificação acadêmica

| Informação | Detalhe |
| --- | --- |
| Aluno | Luis Eduardo de Sousa |
| Turma | 2025.08.53 |
| Curso | Técnico em Desenvolvimento de Sistemas |
| Carga horária | 1200 horas |
| Período | 17/02/2025 a 22/07/2026 |
| Instituição | Senac Taguatinga Norte |
| Unidade Operativa | CEP Jó Rufino e Carlos Aguiar |
| Local | Taguatinga - Distrito Federal |
| Projeto | PI Final de Formatura |
| Instrutor Orientador | Hudson Neves |

## Ambientes publicados

| Serviço | URL |
| --- | --- |
| Projeto online principal | `https://saudeebemestar-luis-senacdf-fronten.vercel.app/` |
| Frontend Vercel (alias técnico) | `https://saudeebemestar-luis-senacdf-frontend.vercel.app` |
| Backend Vercel | `https://saudeebemestar-luis-senacdf-backend.vercel.app` |
| Health check | `https://saudeebemestar-luis-senacdf-backend.vercel.app/health` |
| Readiness check | `https://saudeebemestar-luis-senacdf-backend.vercel.app/health/ready` |

Situação registrada no relatório de estabilização:

- deploy de produção aprovado para o escopo principal;
- frontend, API, banco, autenticação, CRUDs e jobs publicados e validados;
- banco de produção em Neon PostgreSQL 17.10, região São Paulo;
- ambiente local e CI usando PostgreSQL 16;
- SMTP real fora do escopo atual, portanto fluxos dependentes de e-mail real permanecem desativados na produção atual.

## Funcionalidades

- **Landing page pública:** apresentação do produto, pilares da rotina, recursos e planos.
- **Autenticação:** cadastro, login, logout, usuário atual, confirmação de e-mail, redefinição de senha e refresh de sessão.
- **Sessão segura:** access token em memória no frontend e refresh token opaco, rotativo e armazenado em cookie `HttpOnly`.
- **Dashboard:** visão inicial com indicadores, jornada, atalhos, próximos eventos e resumo da rotina.
- **Hábitos:** criação, listagem, edição, filtros, seleção múltipla e remoção.
- **Refeições:** registro de refeições, calorias, descrição, tipo, data/hora e histórico alimentar.
- **Treinos:** organização por tipo, grupo muscular, duração, data/hora e observações.
- **Hidratação:** meta diária, consumo do dia, histórico de consumo e atualização de meta.
- **Agenda:** cadastro, edição, consulta e remoção de compromissos.
- **Notificações:** listagem, resumo, marcação como lida, marcação em massa e limpeza de notificações lidas.
- **Exportação:** geração de relatórios CSV e PDF.
- **Conta:** perfil, troca de e-mail, senha, preferências de notificação, sessões, histórico, plano, faturas e exclusão da conta.
- **Administração:** resumo operacional, usuários, segurança, cobrança, manutenção, auditoria, convites administrativos e ações críticas com step-up.
- **Jobs internos:** notificações, purge administrativo de soft delete e retenção de segurança.

## Arquitetura

```text
[frontend - React/Vite/TypeScript]
        |
        | HTTPS / JSON
        v
[backend - Express /api/v1]
        |
        | pg
        v
[PostgreSQL - migrations 001..005]
```

- `frontend/` é o projeto Vercel da interface.
- `backend/` é o projeto Vercel da API.
- `backend/api/index.js` exporta a aplicação Express para o runtime serverless da Vercel.
- `backend/src/local-server.js` sobe a API localmente na porta configurada.
- `backend/openapi.json` é a fonte do contrato OpenAPI 3.1.
- `frontend/src/types/generated/` contém tipos gerados a partir do OpenAPI.
- `compose.yaml` fornece PostgreSQL 16 e Mailpit para desenvolvimento local.

## Stack técnica

| Camada | Tecnologias | Responsabilidade |
| --- | --- | --- |
| Frontend | React 19, Vite 7, TypeScript, Material UI, React Query, React Router, Day.js | Interface, navegação, UX, consumo da API e estado cliente |
| Backend | Node.js 22, Express 5, PostgreSQL `pg`, JWT, Argon2id, bcrypt, Helmet, CORS, Nodemailer, PDFKit, json2csv | API REST, autenticação, segurança, e-mails, relatórios e regras de domínio |
| Banco | PostgreSQL, migrations SQL, `schema_migrations`, JSONB, índices e constraints | Persistência relacional, auditoria, sessões, rate limit e dados da rotina |
| Qualidade | Node test runner, Vitest, Testing Library, Playwright, ESLint, OpenAPI check, smoke/regression scripts | Gates estáticos, unitários, integração, contrato, bundle e responsividade |
| Deploy | Vercel, Neon PostgreSQL, GitHub Actions | Publicação, banco gerenciado, crons e gates de CI |

## Configuração local

Pré-requisitos:

- Node.js `22.x`;
- npm `10` ou superior;
- Docker e Docker Compose;
- PowerShell, Bash ou terminal equivalente.

Suba os serviços locais:

```bash
docker compose up -d postgres mailpit
```

Serviços locais:

- PostgreSQL: `localhost:5432`
- Banco: `saude_bem_estar`
- Usuário: `saude`
- Mailpit SMTP: `localhost:1025`
- Mailpit UI: `http://localhost:8025`

### Backend local

```bash
cd backend
npm ci
cp .env.example .env
npm run migrate
npm run migrate:status
npm run doctor
npm run dev
```

Configuração mínima para `backend/.env` local:

```dotenv
NODE_ENV=development
PORT=3006
DATABASE_URL=postgresql://saude:saude_local@localhost:5432/saude_bem_estar
JWT_SECRET=gere-um-segredo-local-com-32-caracteres-ou-mais
CORS_ORIGINS=http://localhost:5173
FRONTEND_URL=http://localhost:5173
APP_URL=http://localhost:3006
BILLING_MODE=demo
EXPOSE_RESET_TOKEN=false
```

URLs locais do backend:

- API: `http://localhost:3006/api/v1`
- Health check: `http://localhost:3006/health`
- Readiness check: `http://localhost:3006/health/ready`

### Frontend local

```bash
cd frontend
npm ci
cp .env.example .env
npm run api:types
npm run dev
```

Configuração mínima para `frontend/.env` local:

```dotenv
VITE_API_BASE_URL=http://localhost:3006
VITE_API_TIMEOUT_MS=15000
VITE_APP_NAME=Saúde e Bem-Estar
VITE_SUPPORT_EMAIL=luiseduardosenacdf@gmail.com
VITE_BILLING_MODE=demo
VITE_DEV_BYPASS=false
VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED=true
```

URL local do frontend:

- App: `http://localhost:5173`

## Banco de dados

O banco desta versão é PostgreSQL. O ambiente local usa PostgreSQL 16 via Docker Compose; a produção registrada usa Neon PostgreSQL 17.10.

Migrations principais:

| Migration | Papel |
| --- | --- |
| `001_initial_schema.sql` | Schema inicial, tabelas de usuários, rotina, conta, cobrança, notificações e auditorias |
| `002_auth_and_runtime_hardening.sql` | Refresh tokens, rate limit transacional e ajustes de segurança |
| `003_enforce_plan_quotas.sql` | Controle de cotas de plano no banco |
| `004_security_retention_indexes.sql` | Índices para retenção de segurança |
| `005_remove_totp.sql` | Remoção do fluxo TOTP |

Tabelas essenciais agrupadas:

| Grupo | Tabelas |
| --- | --- |
| Autenticação e sessão | `usuarios`, `tokens_redefinicao_senha`, `tokens_confirmacao_email`, `sessoes_usuario`, `auth_refresh_tokens`, `rate_limit_buckets` |
| Auditoria e administração | `auditoria_login`, `auditoria_admin`, `admin_step_up_tokens` |
| Rotina de saúde | `habitos`, `treinos`, `refeicoes`, `hidratacao_diaria`, `hidratacao_logs`, `agenda_eventos` |
| Notificações | `notificacoes` |
| Conta e cobrança | `conta_planos`, `conta_preferencias_notificacao`, `conta_seguranca`, `cobranca_perfis`, `cobranca_faturas` |

Comandos úteis:

```bash
cd backend
npm run migrate
npm run migrate:status
npm run migrate:reset -- --confirm-reset
npm run doctor
npm run seed
npm run seed:admin
```

`/health/ready` só retorna pronto quando o PostgreSQL responde, as tabelas essenciais existem e a migration mais recente registrada é a `005`.

## API, segurança e contrato

Contrato:

- OpenAPI: `backend/openapi.json`
- Versão do contrato: OpenAPI `3.1.0`
- Servidor base do contrato: `/api/v1`
- Tipos gerados no frontend: `frontend/src/types/generated/`

Gerar tipos do frontend:

```bash
cd frontend
npm run api:types
```

Validar contrato contra as rotas Express:

```bash
cd backend
npm run openapi:check
```

Padrões implementados:

- rotas de negócio sob `/api/v1`;
- `/health` e `/health/ready` fora do prefixo de negócio;
- resposta de erro padronizada com `sucesso`, `erro` e `requestId`;
- header `X-Request-ID` em todas as respostas;
- CORS com origens explícitas;
- Helmet habilitado;
- corpo JSON limitado a `1mb`;
- sanitização de `body`, `params` e `query`;
- senhas novas com Argon2id;
- compatibilidade com hashes bcrypt legados;
- refresh token rotativo, opaco e em cookie `HttpOnly`;
- ações administrativas sensíveis com `X-Admin-Step-Up`;
- jobs internos protegidos por `CRON_SECRET`/`X-Job-Token`;
- exportação CSV com proteção contra fórmulas e limite de linhas por coleção.

Principais grupos da API:

| Prefixo | Responsabilidade |
| --- | --- |
| `/api/v1/autenticacao` | Cadastro, login, refresh, usuário atual, logout e fluxos de senha/e-mail |
| `/api/v1/conta` | Perfil, sessões, segurança, notificações, plano, faturas e exclusão |
| `/api/v1/habitos` | CRUD de hábitos |
| `/api/v1/refeicoes` | CRUD de refeições |
| `/api/v1/treinos` | CRUD de treinos |
| `/api/v1/hidratacao` | Consumo, meta e histórico de hidratação |
| `/api/v1/agenda` | CRUD de eventos |
| `/api/v1/notificacoes` | Listagem, resumo, leitura e limpeza |
| `/api/v1/exportacao` | Relatórios CSV e PDF |
| `/api/v1/admin` | Usuários, segurança, cobrança, auditoria, manutenção e ações críticas |
| `/api/v1/interno` | Jobs internos de notificações, purge e retenção |

Rotas principais do frontend:

| Rota | Tela |
| --- | --- |
| `/` | Landing page |
| `/login` | Login |
| `/cadastro` | Cadastro |
| `/confirmar-email` | Confirmação de e-mail |
| `/reset-password` | Redefinição de senha |
| `/app/inicio` | Início do dashboard |
| `/app/habitos` | Hábitos |
| `/app/refeicoes` | Refeições |
| `/app/treinos` | Treinos |
| `/app/hidratacao` | Hidratação |
| `/app/agenda` | Agenda |
| `/app/notificacoes` | Notificações |
| `/app/exportar` | Exportação |
| `/app/conta` | Conta |
| `/app/admin` | Painel administrativo |

## Deploy na Vercel

Esta versão usa dois projetos Vercel no mesmo repositório:

| Projeto | Root directory | Observação |
| --- | --- | --- |
| Frontend | `frontend/` | SPA React com rewrites para `index.html` |
| Backend | `backend/` | API Express exportada por `backend/api/index.js` |

Configurações relevantes:

- runtime Node.js `22.x`;
- backend na região `gru1`;
- frontend com headers de segurança em `frontend/vercel.json`;
- backend com rewrites e crons em `backend/vercel.json`;
- banco de produção no Neon PostgreSQL;
- `BILLING_MODE=disabled` em produção enquanto não existir provedor real de cobrança;
- SMTP real desativado no deploy atual.

Crons configurados no backend Vercel:

| Horário UTC | Endpoint |
| --- | --- |
| `03:00` | `/api/v1/interno/jobs/security-retention` |
| `04:00` | `/api/v1/interno/jobs/admin-soft-delete-purge` |
| `09:00` | `/api/v1/interno/jobs/notificacoes` |

Variáveis sensíveis nunca devem ser versionadas. Em produção, configurar apenas no painel da plataforma:

- `DATABASE_URL`
- `JWT_SECRET`
- `CORS_ORIGINS`
- `FRONTEND_URL`
- `APP_URL`
- `TRUST_PROXY=true`
- `CRON_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_INITIAL_PASSWORD`
- `EMAIL_*` somente quando SMTP real for ativado

## Qualidade e gates

### Backend sem banco

```bash
cd backend
npm run check
npm run openapi:check
npm run security:scan
npm run test:unit
npm audit --omit=dev --audit-level=high
```

### Backend com PostgreSQL

```bash
cd backend
npm run migrate:reset -- --confirm-reset
npm run migrate:status
npm run doctor
npm run smoke
npm run smoke:notificacoes
npm run test:hydration
npm run regression
```

### Frontend

```bash
cd frontend
npm run api:types
npm run typecheck
npm run lint
npm test
npm run build
npm run bundle:check
npm run bundle:enforce
npm run hardening:audit
npm run hardening:responsive:playwright
```

### Smoke de produção

```bash
cd frontend
npm run smoke:production
```

O workflow `.github/workflows/quality.yml` executa gates de backend estático, backend com PostgreSQL e frontend em pull requests e pushes para `main`.

## Organização de pastas

```text
.
|-- .github/
|   `-- workflows/
|-- backend/
|   |-- api/
|   |-- automacoes/
|   |   |-- banco/
|   |   |-- integracao/
|   |   `-- qualidade/
|   |-- src/
|   |   |-- app/
|   |   |-- database/
|   |   |-- features/
|   |   |-- services/
|   |   `-- shared/
|   |-- tests/
|   |-- openapi.json
|   `-- vercel.json
|-- frontend/
|   |-- public/
|   |-- scripts/
|   |-- src/
|   |   |-- app/
|   |   |-- assets/
|   |   |-- features/
|   |   |-- services/
|   |   |-- shared/
|   |   |-- tests/
|   |   |-- theme/
|   |   `-- types/
|   `-- vercel.json
|-- compose.yaml
`-- STABILIZATION_REPORT.md
```

## Roadmap operacional

- Agendar exercício dedicado de restore do banco Neon.
- Definir provedor SMTP real antes de habilitar confirmação e recuperação por e-mail em produção.
- Monitorar logs, consumo do plano gratuito e execução dos crons.
- Manter OpenAPI, tipos gerados e rotas Express sincronizados.
- Repetir os gates antes de qualquer nova publicação.

## Créditos

- **Aluno:** Luis Eduardo de Sousa
- **Instrutor Orientador:** Hudson Neves
- **Curso:** Técnico em Desenvolvimento de Sistemas
- **Turma:** 2025.08.53
- **Instituição:** Senac Taguatinga Norte
- **Unidade Operativa:** CEP Jó Rufino e Carlos Aguiar
- **Local:** Taguatinga - Distrito Federal
