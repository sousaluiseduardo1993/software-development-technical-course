# Saúde e Bem-Estar

Plataforma web full stack desenvolvida como projeto final do curso Técnico em Desenvolvimento de Sistemas. O sistema centraliza hábitos, treinos, refeições, hidratação, agenda, notificações, conta do usuário, exportação de relatórios e painel administrativo em uma única experiência.

![Status](https://img.shields.io/badge/status-projeto_final-2563eb)
![Uso Acadêmico](https://img.shields.io/badge/uso-acad%C3%AAmico-f59e0b)
![Monorepo](https://img.shields.io/badge/arquitetura-monorepo-0f766e)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20Node.js%20%7C%20MySQL-7c3aed)

## Sumário

- [Visão geral](#visão-geral)
- [Identificação acadêmica](#identificação-acadêmica)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Stack técnica](#stack-técnica)
- [Pré-requisitos](#pré-requisitos)
- [Configuração e execução local](#configuração-e-execução-local)
- [Banco de dados](#banco-de-dados)
- [API e rotas](#api-e-rotas)
- [Qualidade e testes](#qualidade-e-testes)
- [Organização de pastas](#organização-de-pastas)
- [Roadmap](#roadmap)
- [Créditos](#créditos)

## Visão geral

O **Saúde e Bem-Estar** é uma aplicação SaaS local voltada para organização da rotina pessoal de saúde. A proposta é reunir em um só ambiente os principais registros do dia a dia, com autenticação, dashboard, módulos de acompanhamento, área de conta e administração.

O projeto foi desenvolvido em formato de monorepo, separando frontend, backend, automações, banco de dados e testes. A aplicação usa interface React com Material UI, API REST em Node.js/Express e persistência em MySQL.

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

## Funcionalidades

- **Landing page pública:** apresentação da plataforma, pilares da rotina, planos e chamadas para cadastro/login.
- **Autenticação:** cadastro, login, sessão JWT, logout, confirmação de e-mail e redefinição de senha.
- **Dashboard do usuário:** visão inicial com atalhos, indicadores, próximos eventos e histórico resumido.
- **Hábitos:** criação, edição, listagem, filtros, seleção múltipla e remoção de hábitos.
- **Refeições:** registro alimentar com tipo de refeição, descrição, calorias, data/hora e histórico.
- **Treinos:** organização de treinos por tipo, grupo muscular, duração, data/hora e observações.
- **Hidratação:** meta diária, consumo em tempo real, logs e acompanhamento do progresso.
- **Agenda:** cadastro e gerenciamento de compromissos da rotina.
- **Notificações:** resumo, timeline, marcação como lida e limpeza de notificações lidas.
- **Exportação:** geração de relatórios em CSV e PDF.
- **Conta:** perfil, troca de e-mail, senha, preferências de notificação, sessões, histórico de login, plano, faturas e exclusão de conta.
- **Administração:** painel de usuários, segurança, manutenção, cobrança, auditoria, convites administrativos, step-up de senha e ações críticas.
- **Modo de desenvolvimento:** mock local por `VITE_DEV_BYPASS` para validar contratos da interface sem depender sempre da API real.

## Arquitetura

```text
[frontend - React/Vite/TypeScript]
        |
        | HTTP/JSON
        v
[backend - Node.js/Express]
        |
        | mysql2
        v
[MySQL - mundofitnessdb]
```

- `frontend` concentra interface, rotas, estado cliente, tema, serviços de API, componentes compartilhados e testes de integração.
- `backend` concentra API REST, validações, autenticação, regras de domínio, repositórios, jobs, automações de banco e verificações de qualidade.
- O banco MySQL é inicializado pela migração canônica em `backend/src/database/migrations/schema.sql`.
- A organização principal segue módulos de domínio: autenticação, conta, hábitos, refeições, treinos, hidratação, agenda, notificações, exportação, interno e admin.

## Stack técnica

| Camada | Tecnologias | Responsabilidade |
| --- | --- | --- |
| Frontend | React 19, Vite 7, TypeScript, Material UI, React Query, React Router, Day.js | Interface, navegação, UX, consumo da API e estado cliente |
| Backend | Node.js, Express 5, mysql2, JWT, bcrypt, Helmet, CORS, Nodemailer, PDFKit | API REST, autenticação, segurança, serviços, e-mails e relatórios |
| Banco de dados | MySQL, InnoDB, utf8mb4 | Persistência relacional, integridade e histórico dos usuários |
| Qualidade | Vitest, Testing Library, Playwright, scripts de smoke, regression, doctor e security scan | Testes, contratos, responsividade, hardening e validação local |

## Pré-requisitos

- Node.js `22.x` recomendado para manter compatibilidade com frontend e backend.
- npm `10.x` ou superior.
- MySQL local ativo na porta padrão `3306`.
- PowerShell no Windows. Se o comando `npm` estiver bloqueado, use `npm.cmd`.

## Configuração e execução local

### Instalar dependências

```powershell
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
```

### Criar arquivos de ambiente

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

### Preparar banco de dados

```powershell
npm.cmd --prefix backend run prepare:db
```

O comando acima executa a preparação local, recria as migrações e roda o diagnóstico do banco.

### Subir o backend

```powershell
npm.cmd --prefix backend run dev
```

Backend local:

- API: `http://localhost:3006`
- Health check: `http://localhost:3006/health`
- Readiness check: `http://localhost:3006/health/ready`

### Subir o frontend

Em outro terminal:

```powershell
npm.cmd --prefix frontend run dev
```

Frontend local:

- App: `http://localhost:5173`

### Variáveis principais

Backend (`backend/.env.example`):

- `PORT=3006`
- `MYSQL_URL` ou `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET`
- `FRONTEND_URL`
- `APP_URL`
- `CORS_ORIGINS`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_FROM`
- `EMAIL_PASS` deve ser configurado apenas no ambiente local/deploy. Não versionar senha real.
- `ADMIN_EMAIL`

Frontend (`frontend/.env.example`):

- `VITE_API_BASE_URL=http://localhost:3006`
- `VITE_API_TIMEOUT_MS=15000`
- `VITE_APP_NAME=Saúde e Bem-Estar`
- `VITE_AUTH_STORAGE_KEY=sbe_session_v1`
- `VITE_DEV_BYPASS=false`
- `VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED=true`

## Banco de dados

Banco padrão do projeto: `mundofitnessdb`.

Schema principal:

- `backend/src/database/migrations/schema.sql`

Grupos de tabelas implementados:

| Grupo | Tabelas |
| --- | --- |
| Autenticação e sessão | `usuarios`, `tokens_redefinicao_senha`, `tokens_confirmacao_email`, `sessoes_usuario`, `auditoria_login` |
| Administração e auditoria | `auditoria_admin`, `admin_step_up_tokens` |
| Rotina de saúde | `habitos`, `treinos`, `refeicoes`, `hidratacao_diaria`, `hidratacao_logs`, `agenda_eventos` |
| Notificações | `notificacoes` |
| Conta, planos e cobrança | `conta_planos`, `conta_preferencias_notificacao`, `conta_seguranca`, `cobranca_perfis`, `cobranca_faturas` |

Comandos úteis:

```powershell
npm.cmd --prefix backend run setup:db
npm.cmd --prefix backend run migrate
npm.cmd --prefix backend run migrate:reset
npm.cmd --prefix backend run doctor
npm.cmd --prefix backend run seed
npm.cmd --prefix backend run admin:promote
```

## API e rotas

### Rotas do frontend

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

### Principais grupos da API

| Prefixo | Responsabilidade |
| --- | --- |
| `/autenticacao` | Cadastro, login, usuário atual, logout, recuperação de senha e confirmação de e-mail |
| `/conta` | Perfil, e-mail, senha, sessões, notificações, plano, faturas, exportações e exclusão de conta |
| `/habitos` | CRUD de hábitos |
| `/refeicoes` | CRUD de refeições |
| `/treinos` | CRUD de treinos |
| `/hidratacao` | Consulta do dia, consumo, meta e remoção de registros |
| `/agenda` | CRUD de eventos |
| `/notificacoes` | Lista, resumo, leitura e limpeza de notificações |
| `/exportacao` | Relatórios CSV e PDF |
| `/admin` | Resumo, usuários, segurança, manutenção, cobrança, auditoria e ações administrativas |
| `/interno` | Jobs internos de notificações e limpeza administrativa |

## Qualidade e testes

### Backend

```powershell
npm.cmd --prefix backend run check
npm.cmd --prefix backend run security:scan
npm.cmd --prefix backend run smoke
npm.cmd --prefix backend run smoke:notificacoes
npm.cmd --prefix backend run test:hydration
npm.cmd --prefix backend run regression
npm.cmd --prefix backend run verify:local
```

### Frontend

```powershell
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run test
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run typecheck
npm.cmd --prefix frontend run verify:hardening
```

O frontend possui testes de integração para autenticação, conta, admin, dashboard, responsividade, contratos do design system, armazenamento seguro, notificações e hardening. O backend possui automações para integração, segurança, banco, smoke tests, hidratação, notificações e regressão.

## Organização de pastas

```text
.
|-- backend/
|   |-- automacoes/
|   |   |-- banco/
|   |   |-- integracao/
|   |   `-- qualidade/
|   |-- scripts/
|   `-- src/
|       |-- app/
|       |-- database/
|       |-- features/
|       |-- services/
|       `-- shared/
`-- frontend/
    |-- public/
    `-- src/
        |-- app/
        |-- assets/
        |-- features/
        |-- services/
        |-- shared/
        |-- styles/
        |-- tests/
        |-- theme/
        `-- types/
```

## Roadmap

- Consolidar documentação de deploy para ambientes de desenvolvimento, homologação e produção.
- Expandir observabilidade com logs estruturados e métricas de erro.
- Aumentar cobertura de integração entre frontend, backend e banco.
- Publicar guia de contribuição com convenções de branch, commit e revisão.

## Créditos

- **Aluno:** Luis Eduardo de Sousa
- **Instrutor Orientador:** Hudson Neves
- **Curso:** Técnico em Desenvolvimento de Sistemas
- **Turma:** 2025.08.53
- **Instituição:** Senac Taguatinga Norte
- **Unidade Operativa:** CEP Jó Rufino e Carlos Aguiar
- **Local:** Taguatinga - Distrito Federal
