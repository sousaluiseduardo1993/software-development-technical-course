# Plano de testes

> Registro da atividade acadêmica. Texto revisado para leitura no GitHub.

SAÚDE E BEM-ESTAR

PLANO DE TESTES

Sistema Web Saúde e Bem-Estar

Versão 1.0

Identificador: SBE-PT-001

Atualização: 07 de julho de 2026

Autor técnico: Luis Eduardo

Documento elaborado a partir do template de Plano de Testes e do estado real do projeto no pacote ZIP.

Histórico da Revisão

Versão

Descrição

Autor

Área/Setor

07/07/2026

1.0

Emissão inicial do Plano de Testes do projeto Saúde e Bem-Estar, baseado no template acadêmico e na análise do ZIP do projeto.

Desenvolvimento / Qualidade

Identificação do Plano de Testes

Campo

Valor

Código do Plano

SBE-PT-001

Nome do Plano

Plano de Testes - Sistema Web Saúde e Bem-Estar

Projeto

Saúde e Bem-Estar

Versão

1.0

Base analisada

Projeto PIFINAL.zip, README.md, STABILIZATION_REPORT.md, package.json, openapi.json, migrations, rotas, testes e scripts de qualidade.

Escopo tecnológico

Frontend React/Vite/TypeScript/MUI, backend Node.js 22/Express, PostgreSQL, Vercel, Neon, Docker local e Mailpit.

Índice Analítico

### 1. Introdução

### 2. Escopo

### 3. Abordagem

### 4. Missão de Avaliação e Motivação dos Testes

### 5. Itens de Teste-Alvo

### 6. Resumo dos Testes Planejados

### 7. Abordagem dos Testes

### 8. Critérios de Entrada e de Saída

### 9. Produtos Liberados

### 10. Fluxo de Trabalho de Teste

### 11. Necessidades Ambientais

### 12. Responsabilidades, Perfil da Equipe e Necessidades de Treinamento

### 13. Matriz de Casos de Teste Prioritários

### 1. Introdução

### 1.1. Objeto

Este Plano de Testes define a estratégia de verificação do sistema web Saúde e Bem-Estar, uma aplicação full stack acadêmica voltada à organização da rotina saudável do usuário. O sistema contempla landing pública, autenticação, dashboard protegido, hábitos, refeições, treinos, hidratação, agenda, notificações, exportação CSV/PDF, conta, segurança e painel administrativo.

A base técnica analisada contém frontend React 19 com Vite 7, TypeScript, Material UI, React Router e TanStack Query; backend Node.js 22 com Express 5; banco PostgreSQL com migrations 001 a 005; contrato OpenAPI; scripts de smoke, regressão, segurança, responsividade, bundle e CI.

### 1.2. Objetivo

O objetivo é estabelecer quais testes serão executados, quais evidências serão aceitas, quais critérios bloqueiam a aprovação e como validar o produto antes de manutenção, demonstração acadêmica, homologação ou deploy.

O plano prioriza riscos reais do projeto: autenticação, sessões, isolamento de dados por usuário, CRUDs centrais, painel administrativo, responsividade, acessibilidade, segurança, readiness, jobs internos, exportações e integração frontend-backend.

### 2. Escopo

Fazem parte deste plano os testes necessários para validar o comportamento externo e operacional do projeto no escopo web. Os testes são organizados por risco, domínio funcional e gate técnico.

Categoria

Será testado

Não será testado / limite

Portal público

Landing, chamadas de cadastro/login, tema claro/escuro e responsividade.

Campanhas comerciais reais e SEO avançado fora do escopo acadêmico.

Autenticação

Cadastro, login, refresh cookie HttpOnly, usuário atual, logout, recuperação e redefinição quando SMTP estiver configurado.

2FA operacional, login social e provedores externos.

Rotina do usuário

CRUD de hábitos, refeições, treinos, hidratação e agenda, com validações e isolamento por usuário.

Integração com wearables, prescrição médica ou cálculo clínico validado.

Notificações

Resumo, marcar como lida, marcar todas, limpar lidas e job protegido.

Envio real por e-mail sem SMTP configurado.

Conta e segurança

Perfil, senha, e-mail, preferências, sessões, últimos logins, plano simulado, faturas e exclusão de conta.

Cobrança real, gateway de pagamento e conciliação financeira.

Administração

Usuários, diagnóstico, step-up, alteração de papel/status, reset, sessões, auditoria, manutenção e financeiro simulado.

Operação humana de suporte formal fora do sistema.

Banco de dados

Migrations 001-005, 20 tabelas essenciais, readiness, integridade, rollback e retenção.

Restore de produção real sem janela operacional dedicada.

Qualidade frontend

Typecheck, lint, Vitest, build, bundle, hardening, responsividade e smoke de produção.

Testes visuais pixel-perfect em todos os navegadores do mercado.

Deploy/Operação

Vercel frontend/backend, CORS, HTTPS, health, ready, crons e variáveis críticas.

Publicação automática por este plano.

### 3. Abordagem

A abordagem combina testes automatizados existentes, inspeção manual orientada por checklist e validação operacional por comandos. O plano não substitui os testes já existentes no repositório; ele organiza o uso deles como evidência de aceite.

Nível

Como será executado

Evidência esperada

Estático

Análise de tipos, lint, OpenAPI, scanner de segredos e auditoria de dependências.

Logs sem erro em npm run check, openapi:check, security:scan, typecheck, lint e npm audit.

Unitário/contrato

Node test no backend e Vitest no frontend.

Todos os testes aprovados, sem snapshots quebrados e sem mocks de desenvolvimento no build.

Integração

PostgreSQL local descartável, migrations, doctor, smoke, hydration, notificações e regressão.

Banco pronto, migration 005 aplicada e fluxos principais executados com sucesso.

Interface

Teste manual e Playwright de responsividade nos breakpoints 320, 768, 1024 e 1440.

Sem sobreposição, sem texto ilegível, sem quebra em mobile e desktop.

Segurança

Autenticação, cookie, sessão, roles, CORS, rate limit, step-up, auditoria e revogação.

Acesso indevido bloqueado; tokens e segredos não expostos.

Operação

Health/readiness, crons, variáveis, Vercel e Neon.

Ambiente responde e jobs protegidos não aceitam chamada sem segredo.

Critério geral: qualquer falha crítica em autenticação, autorização, perda de dados, segurança, build, migration, readiness ou fluxo principal bloqueia aprovação até correção e reteste.

### 4. Missão de Avaliação e Motivação dos Testes

### 4.1. Fundamentos

O Saúde e Bem-Estar concentra dados pessoais e registros autodeclarados de rotina. Por isso, a avaliação deve garantir que cada usuário veja somente seus próprios dados, que ações administrativas sejam controladas, que a aplicação funcione em desktop e mobile e que a API mantenha contrato estável para o frontend.

O projeto já possui gates técnicos relevantes: backend com scripts de check, security scan, OpenAPI, smoke, regressão e testes unitários; frontend com typecheck, lint, Vitest, build, bundle, hardening e responsividade. O plano transforma esses recursos em uma rotina objetiva de validação.

O deploy é dividido em dois projetos Vercel, com PostgreSQL gerenciado e Node.js 22.x. Portanto, os testes devem cobrir tanto a execução local controlada quanto a operação publicada, sem usar testes destrutivos em produção.

### 4.2. Missão de Avaliação

A missão deste plano é localizar defeitos relevantes antes da homologação, informar riscos de qualidade, verificar requisitos funcionais e não funcionais, validar a experiência do usuário e bloquear liberação quando houver risco de segurança, dados, regressão ou indisponibilidade.

### 4.3. Motivadores dos Testes

Garantir login, refresh, logout e proteção de sessão sem exposição de refresh token no JSON.

Validar os CRUDs principais: hábitos, refeições, treinos, hidratação e agenda.

Evitar regressões de interface em tema claro/escuro, mobile, tabelas, dialogs, selects e formulários.

Comprovar integridade de PostgreSQL, migrations, readiness e isolamento por usuario_id.

Validar painel administrativo, step-up e ações críticas com auditoria.

Comprovar que exportações CSV/PDF funcionam e não expõem dados de outro usuário.

Confirmar que jobs internos exigem segredo e não rodam em concorrência insegura.

Manter o deploy bloqueado quando typecheck, lint, build, testes, bundle, segurança ou OpenAPI falharem.

### 5. Itens de Teste-Alvo

A lista abaixo consolida os itens do ZIP que precisam ser tratados como alvo de teste.

Item

Descrição

Prioridade

Frontend SPA

React/Vite/TypeScript/MUI, rotas públicas e protegidas, tema, layout, componentes, dialogs, cards, DataGrid e responsividade.

Alta

API REST

Express 5, /api/v1, middlewares, controllers, services, repositories, validators e resposta padronizada.

Alta

OpenAPI

Contrato backend/openapi.json usado para validação e geração de tipos do frontend.

Alta

Banco PostgreSQL

Migrations 001 a 005, schema_migrations, 20 tabelas essenciais e readiness.

Alta

Autenticação e segurança

JWT em memória, refresh cookie HttpOnly, Argon2id, bcrypt legado, rate limit, CORS, roles, sessões e auditoria.

Crítica

Domínios de rotina

Hábitos, refeições, treinos, hidratação, agenda, notificações e exportação.

Alta

Conta e Admin

Perfil, senha, e-mail, preferências, sessões, plano, faturas, usuários, step-up, manutenção e auditoria.

Crítica

Jobs internos

Notificações, purge administrativo e retenção de segurança por CRON_SECRET/X-Job-Token.

Alta

Infraestrutura

Vercel frontend/backend, Neon, Docker Compose, Mailpit local e variáveis de ambiente.

Alta

Documentação

README, relatório de estabilização, SRS, plano de testes e evidências de execução.

Média

### 6. Resumo dos Testes Planejados

### 6.1. Resumo das Inclusões dos Testes

Tipo de teste

Inclusão neste plano

Automação

Integridade de dados e banco

Sim: migrations, schema, CRUDs, isolamento e rollback.

Alta

Funcionamento

Sim: fluxos funcionais por domínio.

Alta + manual

Ciclos de negócio

Sim: rotina diária, notificações, exportações, conta e admin.

Média

Interface do usuário

Sim: responsividade, tema, a11y básica, navegação e estados.

Média + manual

Perfil de desempenho

Sim: build, bundle e operações principais.

Média

Carga

Parcial: carga leve/controlada em ambiente local ou preview.

Média

Stress

Parcial: limites de formulário, rate limit e concorrência de jobs/admin.

Média

Volume

Parcial: paginação, listas, exportação e histórico.

Média

Segurança e controle de acesso

Sim: tokens, cookies, roles, step-up, CORS e segredos.

Alta

Tolerância a falhas/recuperação

Parcial: falhas de banco/SMTP/jobs e rollback.

Média

Configuração

Sim: Node 22, envs, Vercel, CORS, Mailpit e banco.

Alta

Instalação

Sim: npm ci, compose, migrations, dev e build.

Alta

### 6.2. Resumo dos Outros Candidatos a Possível Inclusão

Teste de restauração real do Neon em janela separada.

Teste E2E completo com Playwright cobrindo cadastro, login, CRUDs e admin em preview dedicado.

Teste visual regressivo por screenshot para páginas críticas.

Teste de acessibilidade com ferramenta dedicada, como axe, além das validações atuais.

Teste de performance com k6 ou autocannon para endpoints críticos.

### 6.3. Resumo das Exclusões dos Testes

Teste excluído

Motivo

Cobrança real

O billing do projeto é simulado; não existe gateway de pagamento integrado.

Aplicativo móvel nativo

O produto entregue é uma aplicação web responsiva, não React Native ou app nativo.

Certificação jurídica LGPD

LGPD é referência de qualidade; certificação jurídica formal exige auditoria especializada.

Teste destrutivo em produção

Não é permitido apagar ou gerar massa agressiva em produção. Usar local ou preview isolado.

SMTP real em produção

Fluxos de e-mail dependem de provedor SMTP configurado, atualmente tratado como dependência operacional.

Testes clínicos ou médicos

A plataforma organiza rotina saudável e não presta serviço médico, nutricional ou diagnóstico.

### 7. Abordagem dos Testes

Os testes serão executados em camadas. Primeiro são aplicados gates estáticos e de contrato; depois banco e integração; em seguida interface, responsividade, segurança e operação. Falhas críticas interrompem a progressão até correção.

### 7.1. Catálogos Iniciais de Ideias de Teste e Outras Fontes de Referência

Especificação de Requisitos de Software v1.0 do Saúde e Bem-Estar.

README.md e STABILIZATION_REPORT.md do projeto.

backend/openapi.json e rotas Express.

Migrations 001 a 005 e backend/src/database/schema-contract.js.

Scripts do backend: check, openapi:check, security:scan, migrate, doctor, smoke, smoke:notificacoes, test:hydration e regression.

Scripts do frontend: api:types, typecheck, lint, test, build, bundle:check, bundle:enforce, hardening:audit e hardening:responsive:playwright.

Testes existentes em backend/tests e frontend/src/tests/integration.

Relatos de risco anteriores: dark mode, overlay de selects/dialogs, sessões acumuladas, últimos logins, admin e deploy.

### 7.2. Tipos e Técnicas de Teste

### 7.2.1. Teste de Integridade de Dados e de Banco de Dados

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Verificar se o PostgreSQL mantém schema, migrations, integridade, isolamento por usuário, transações e retenção sem corrupção de dados.

Técnica

Executar migrations em banco local descartável; consultar migrate:status e doctor; exercitar CRUDs; validar 20 tabelas essenciais; testar rollback de manutenção/admin; confirmar que dados de um usuário não aparecem para outro.

Estratégias

Usar massa mínima por domínio, dois usuários distintos, um administrador e comandos automatizados do backend. Comparar respostas da API com registros persistidos e readiness.

Ferramentas necessárias

Docker Compose, PostgreSQL 16 local, npm run migrate:reset, migrate:status, doctor, smoke, regression, psql/cliente SQL quando necessário.

Critérios de êxito

Migration 005 registrada; schema completo; CRUDs persistem e removem corretamente; nenhum dado cruza usuario_id; readiness retorna pronto apenas com banco válido.

Considerações especiais

Não executar reset em produção. Testes destrutivos devem usar banco local ou preview isolado.

### 7.2.2. Teste de Funcionamento

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Confirmar que as funções principais entregam o comportamento esperado ao usuário e ao administrador.

Técnica

Executar cadastro, login, dashboard, CRUDs, notificações, exportações, conta, sessões, faturas simuladas, admin e jobs internos com dados válidos e inválidos.

Estratégias

Validar fluxo feliz, validações de erro, campos obrigatórios, mensagens, estados vazios, carregamento, sucesso, falha e permissões.

Ferramentas necessárias

Vitest, Node test, scripts smoke/regression, navegador manual, Postman/Insomnia opcional.

Critérios de êxito

Todas as funções críticas respondem corretamente; erros são claros; dados criados podem ser lidos, editados e removidos; usuários não autorizados recebem bloqueio.

Considerações especiais

Recuperação de senha e confirmação de e-mail dependem de SMTP/Mailpit quando habilitados.

### 7.2.3. Teste de Ciclos de Negócios

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Validar a jornada diária e administrativa do produto ao longo do tempo.

Técnica

Simular um usuário criando rotina diária: hábito, refeição, treino, água e agenda; depois gerar notificações, marcar leitura, exportar relatório, alterar preferências e revisar conta. Simular admin analisando usuário, aplicando manutenção e consultando auditoria.

Estratégias

Executar ciclos com datas atuais, datas futuras, datas passadas e registros repetidos. Verificar totais, filtros, próximas atividades, consumo de água, eventos e notificações.

Ferramentas necessárias

Scripts de smoke/hydration/notificações, browser, dados controlados no banco e crons manuais em ambiente seguro.

Critérios de êxito

A rotina do usuário permanece coerente; lembretes e filtros respeitam data; admin audita ações críticas; exports refletem dados do ciclo.

Considerações especiais

Crons devem ser acionados manualmente com segredo em ambiente de teste quando necessário.

### 7.2.4. Teste de Interface do Usuário

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Validar navegação, clareza visual, responsividade, acessibilidade básica e estados dos componentes.

Técnica

Percorrer rotas públicas e protegidas em desktop e mobile; testar tema claro/escuro; abrir dialogs, selects, tabelas, cards e formulários; navegar por teclado; validar foco e contraste.

Estratégias

Usar breakpoints 320, 768, 1024 e 1440; testar com conteúdo vazio e cheio; verificar se overlays não travam a tela indevidamente e se textos digitados são legíveis.

Ferramentas necessárias

Playwright, Testing Library, navegador Chrome/Edge, scripts hardening:responsive:playwright e testes de a11y existentes.

Critérios de êxito

Sem sobreposição, clipping, texto invisível, foco perdido ou navegação quebrada; componentes críticos possuem labels e feedbacks claros.

Considerações especiais

Auditoria WCAG completa pode exigir ferramenta adicional; este plano cobre a11y funcional mínima e regressões visuais críticas.

### 7.2.5. Determinação do Perfil de Desempenho

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Medir comportamento de build, bundle e operações comuns sob uso normal.

Técnica

Executar build, bundle:check, bundle:enforce e fluxos comuns; observar tempo de carregamento percebido, lazy loading, uso de mocks e tamanho dos chunks.

Estratégias

Comparar com budgets do projeto e verificar se devBypassMock não entra no bundle de produção.

Ferramentas necessárias

Vite build, scripts de bundle, smoke de produção, DevTools opcional.

Critérios de êxito

Build final aprovado; budgets respeitados; rotas lazy mantidas; sem mock de desenvolvimento no bundle.

Considerações especiais

Medição numérica avançada de tempo de resposta deve ser feita em ambiente dedicado para evitar ruído.

### 7.2.6. Teste de Carga

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Avaliar se a aplicação suporta carga leve e moderada em fluxos principais sem falhas óbvias.

Técnica

Repetir chamadas de login, listagens e CRUDs em ambiente local/preview, sem agressão à produção. Avaliar endpoints de maior uso: /autenticacao/login, /habitos, /refeicoes, /treinos, /hidratacao, /agenda e /notificacoes.

Estratégias

Gerar massa controlada e medir erros HTTP, latência aproximada e estabilidade de banco. Verificar paginação e limites.

Ferramentas necessárias

Scripts internos, autocannon/k6 opcional, logs do backend e monitoramento local.

Critérios de êxito

Sem 5xx inesperado, sem degradação grave, sem vazamento de dados, sem queda de readiness.

Considerações especiais

Não usar carga pesada no plano gratuito de produção; executar em janela controlada.

### 7.2.7. Teste de Stress

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Entender como o sistema falha em condições limite e confirmar mensagens seguras.

Técnica

Enviar entradas inválidas, payloads grandes dentro de limites, repetição de login, senha incorreta, token expirado, refresh reutilizado, step-up ausente e concorrência de jobs/admin.

Estratégias

Observar rate limit, códigos 400/401/403/409/429/503, rollback e requestId.

Ferramentas necessárias

Node test, smoke/regression, Postman/Insomnia, logs e banco local.

Critérios de êxito

O sistema falha de forma controlada, sem quebrar sessão válida, sem expor stack trace, segredo, token ou dado de outro usuário.

Considerações especiais

Testes de stress devem evitar produção e devem preservar logs para análise.

### 7.2.8. Teste de Volume

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Avaliar listas e exportações com volume maior de dados.

Técnica

Criar volume controlado de hábitos, refeições, treinos, água, agenda, notificações, sessões e logins; testar paginação, filtros, limpeza de lidas e exportações CSV/PDF.

Estratégias

Validar tempo aceitável, paginação, ausência de travamento visual e integridade de arquivo gerado.

Ferramentas necessárias

Seed controlado, scripts de dados, navegador, CSV/PDF viewer e banco local.

Critérios de êxito

Listas continuam navegáveis; exportações baixam corretamente; limpeza e manutenção não removem dados errados.

Considerações especiais

Volume artificial deve respeitar limites de ambiente e não simular carga clínica ou financeira real.

### 7.2.9. Teste de Segurança e de Controle de Acesso

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Garantir que autenticação, autorização, sessão, CORS, step-up e segredos estejam protegidos.

Técnica

Testar acesso sem token, token inválido, usuário comum em rota admin, admin sem step-up, refresh revogado, logout, encerrar sessões, último admin, CORS e jobs sem segredo.

Estratégias

Combinar testes automatizados de backend com inspeção de cookies e headers. Confirmar HttpOnly, Secure/SameSite em produção, X-Request-ID e erros padronizados.

Ferramentas necessárias

backend/tests, security:scan, npm audit, DevTools, curl/Postman e logs.

Critérios de êxito

Acesso indevido bloqueado; refresh token nunca aparece no JSON; senha hash; segredos ausentes do código; jobs protegidos.

Considerações especiais

Teste de pentest completo não faz parte deste plano, mas achados críticos devem virar correção obrigatória.

7.2.10. Teste de Tolerância a Falhas e de Recuperação

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Verificar comportamento quando banco, SMTP, job, token ou dependência falham.

Técnica

Derrubar banco local, remover variável obrigatória, desabilitar SMTP, simular falha em reset admin, executar job concorrente e testar readiness.

Estratégias

Observar 503/erros controlados, rollback e logs sem segredos. Confirmar que SMTP ausente limita apenas fluxos de e-mail.

Ferramentas necessárias

Docker Compose, logs, scripts doctor/readiness, testes de admin e jobs.

Critérios de êxito

Falha controlada, sem perda indevida de dados; readiness reflete estado real; transações críticas fazem rollback.

Considerações especiais

Restore real do Neon deve ser planejado como exercício operacional separado.

7.2.11. Teste de Configuração

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Confirmar que a aplicação roda nos ambientes esperados e rejeita configuração insegura.

Técnica

Validar Node.js 22.x, npm 10+, .env.example, VITE_API_BASE_URL, CORS_ORIGINS, DATABASE_URL, JWT_SECRET, CRON_SECRET, FRONTEND_URL, APP_URL, Vercel e Docker.

Estratégias

Executar boot local e verificar erros de ensure-env; conferir headers de segurança no frontend e runtime Node na Vercel.

Ferramentas necessárias

npm, Docker, Vercel, scripts ensure-env, README e arquivos vercel.json.

Critérios de êxito

Ambiente local sobe com compose; build e API iniciam; produção não aceita segredo fraco nem origem indevida.

Considerações especiais

Valores reais de segredo não devem aparecer no documento, logs ou repositório.

7.2.12. Teste de Instalação

Campo

Definição aplicada ao Saúde e Bem-Estar

Objetivo da técnica

Garantir que o projeto possa ser instalado e preparado de forma reproduzível.

Técnica

Executar npm ci no frontend/backend, copiar envs de exemplo, subir compose, aplicar migrations, gerar tipos, iniciar backend e frontend, executar build.

Estratégias

Seguir README como roteiro; registrar erros de dependência, versão Node, portas, banco e API base.

Ferramentas necessárias

Node 22, npm 10+, Docker, Git, VS Code/terminal, scripts do package.json.

Critérios de êxito

Instalação limpa conclui sem ajustes manuais fora do README; migrations e app local funcionam.

Considerações especiais

node_modules não deve ser versionado nem usado como fonte de verdade do projeto.

### 8. Critérios de Entrada e de Saída

### 8.1. Plano de Teste

### 8.1.1. Critérios de Entrada de Plano de Teste

ZIP do projeto disponível e extraível.

Node.js 22.x e npm 10+ configurados.

Docker disponível para PostgreSQL e Mailpit local.

Variáveis locais criadas a partir de .env.example, sem segredos reais no documento.

README, OpenAPI, migrations e package.json disponíveis.

Banco local ou preview isolado preparado para testes destrutivos.

### 8.1.2. Critérios de Saída de Plano de Teste

Gates obrigatórios aprovados ou falhas documentadas com severidade e plano de correção.

Fluxos críticos de usuário e admin validados.

Nenhum blocker aberto em autenticação, autorização, banco, migrations, build, CORS, readiness ou dados pessoais.

Evidências de execução anexadas ou referenciadas: logs, screenshots, relatórios e lista de defeitos.

Limitações conhecidas registradas: SMTP, billing simulado, app móvel, 2FA e restore dedicado.

### 8.1.3. Critérios de Suspensão e de Reinício

Suspender quando

Reiniciar quando

Banco local indisponível ou migration falhando.

Banco for recriado e migrate:status/doctor ficarem verdes.

Build ou typecheck quebrar.

Correção aplicada e gate correspondente aprovado.

Falha de segurança expõe token, segredo ou dado de outro usuário.

Correção revisada, teste específico criado/executado e regressão aprovada.

Ambiente errado apontar para produção durante teste destrutivo.

Configuração for corrigida e confirmada antes de qualquer nova execução.

Falhas de infraestrutura impedirem coleta de evidência.

Ambiente estabilizado e registro da interrupção documentado.

### 8.2. Ciclos de Teste

Ciclo

Entrada

Saída esperada

Ciclo 1 - Estático

Dependências instaladas.

Check, lint, typecheck, OpenAPI, security scan e audit sem blockers.

Ciclo 2 - Banco/API

PostgreSQL local limpo.

Migrations, doctor, smoke, hydration e regression aprovados.

Ciclo 3 - Frontend

API/base types prontos.

Vitest, build, bundle e responsividade aprovados.

Ciclo 4 - Manual crítico

Ambiente local ou preview estável.

Checklist de rotas, CRUDs, conta, admin, exportação e UI concluído.

Ciclo 5 - Operação

URLs e variáveis conferidas.

Health/ready, CORS, jobs e produção/preview validados sem teste destrutivo.

### 9. Produtos Liberados

Produto de teste

Conteúdo esperado

Frequência

Sumário de avaliação

Resumo de status, blockers, riscos, testes executados e decisão de liberação.

Ao final de cada ciclo.

Relatório de cobertura

Relação entre requisitos/domínios e testes executados.

Ao final do plano ou release.

Registro de incidentes

Defeito, severidade, evidência, ambiente, responsável, status e reteste.

Durante toda a execução.

Logs de gates

Saída de comandos npm, CI, migrations, build, tests, audit e smoke.

A cada execução.

Screenshots/evidências visuais

Rotas críticas em desktop/mobile, tema claro/escuro e estados de erro/vazio.

Manual crítico e regressões visuais.

Conjunto de regressão

Scripts existentes do backend/frontend e checklist manual mínimo.

Mantido continuamente.

### 9.1. Sumários de Avaliação de Testes

Cada sumário deve informar versão testada, ambiente, comandos executados, quantidade de testes aprovados/falhados, defeitos críticos e decisão: aprovado, aprovado com ressalvas ou reprovado.

### 9.2. Geração de Relatórios sobre Cobertura de Teste

A cobertura será medida por domínio funcional, requisito crítico e gate técnico, não apenas por percentual de linhas de código. Os domínios mínimos são autenticação, rotina, conta, admin, banco, frontend, segurança e operação.

### 9.3. Relatórios da Qualidade Perceptível

A qualidade perceptível será avaliada por responsividade, clareza visual, contraste, estado de carregamento, textos PT-BR, navegação por teclado, mensagens e ausência de overlays ou telas travadas.

### 9.4. Registros de Incidentes e Solicitações de Mudança

Incidentes devem registrar ambiente, passos para reproduzir, resultado esperado, resultado obtido, evidência, severidade, impacto, responsável e status de reteste.

### 9.5. Conjunto de Testes de Regressão e Scripts de Teste de Suporte

O conjunto mínimo de regressão é formado pelos scripts já existentes nos package.json do backend e frontend, mais o checklist manual das rotas críticas.

### 9.6. Produtos de Trabalho Adicionais

Planilha de casos de teste, se a banca ou equipe solicitar controle separado.

Relatório de screenshots por breakpoint.

Matriz de rastreabilidade entre SRS, plano e casos executados.

Registro de lições aprendidas para próxima versão.

### 10. Fluxo de Trabalho de Teste

O fluxo abaixo deve ser seguido sempre que houver alteração relevante no projeto, preparação de entrega acadêmica, correção de bug crítico ou nova tentativa de deploy.

Preparar ambiente: confirmar Node 22, instalar dependências com npm ci e configurar .env local.

Subir banco e Mailpit com Docker Compose.

Executar backend estático: check, openapi:check, security:scan, test:unit e audit.

Executar banco/API: migrate:reset, migrate:status, doctor, smoke, smoke:notificacoes, test:hydration e regression.

Executar frontend: api:types, typecheck, lint, test, build, bundle:check, bundle:enforce, hardening:audit e responsividade.

Executar checklist manual: login, dashboard, CRUDs, hidratação, notificações, conta, admin, exportações e logout.

Registrar defeitos com severidade e evidência.

Corrigir, retestar o caso afetado e executar regressão mínima.

Emitir sumário de avaliação e decisão de aceite.

Severidade

Definição

Exemplo

S1 - Bloqueador

Impede uso, segurança, dados, build ou deploy.

Login não funciona; usuário acessa dados de outro; migration falha.

S2 - Alta

Fluxo importante falha, mas há contorno limitado.

CRUD salva errado; admin não seleciona usuário; exportação quebra.

S3 - Média

Problema funcional ou visual com impacto moderado.

Mensagem confusa; lista sem estado vazio; filtro inconsistente.

S4 - Baixa

Ajuste cosmético ou melhoria sem risco imediato.

Espaçamento, microcopy, refinamento visual.

### 11. Necessidades Ambientais

### 11.1. Hardware Básico do Sistema

Recurso

Quantidade

Nome e tipo

Máquina de desenvolvimento/teste

1+

Windows, Linux ou macOS com Node.js 22, npm, Git e navegador moderno.

Banco de dados local

PostgreSQL 16 via Docker Compose.

Servidor de e-mail local

Mailpit para testes de SMTP em desenvolvimento.

Ambiente de preview/produção

1+

Vercel frontend/backend e Neon PostgreSQL quando aplicável.

Navegadores

2+

Chrome/Edge para execução manual; Chromium via Playwright para responsividade.

### 11.2. Elementos de Software Básicos do Ambiente de Teste

Software

Versão

Uso

Node.js

22.x

Runtime obrigatório de frontend/backend e CI.

npm

10+

Instalação e execução de scripts.

Docker / Docker Compose

Atual

PostgreSQL 16 e Mailpit local.

PostgreSQL

### 16 local / 17.10 Neon

Persistência e validação de schema.

React/Vite/TypeScript/MUI

Conforme package.json

Frontend e testes de interface.

Express/pg/JWT/Argon2

Conforme package.json

Backend, banco e segurança.

Playwright/Vitest/Testing Library

Conforme package.json

Testes frontend e responsividade.

### 11.3. Ferramentas de Produtividade e de Suporte

Categoria

Ferramenta

Uso

Controle de versão

Git/GitHub

Controle de mudanças e CI.

Qualidade backend

npm scripts backend

Check, OpenAPI, security, migrations, smoke e regression.

Qualidade frontend

npm scripts frontend

Typecheck, lint, tests, build, bundle e hardening.

Banco

Docker, psql ou cliente SQL

Setup local, inspeção e diagnóstico.

API

Postman/Insomnia/curl

Teste manual de endpoints quando necessário.

Navegador

Chrome/Edge DevTools

Cookies, headers, responsividade e console.

Documentação

DOCX/Markdown

Plano, SRS, evidências e relatórios.

### 11.4. Configurações do Ambiente de Teste

Configuração

Descrição

Implementação física/lógica

Local desenvolvimento

Ambiente para testes destrutivos e depuração.

Node 22 + Docker PostgreSQL 16 + Mailpit + frontend localhost:5173 + backend localhost:3006.

CI qualidade

Ambiente automatizado de gates.

GitHub Actions com PostgreSQL 16 e scripts de frontend/backend.

Preview isolado

Ambiente seguro para homologação sem afetar produção.

Vercel preview + banco isolado quando disponível.

Produção

Somente smoke não destrutivo e monitoramento.

Vercel frontend/backend + Neon + health/ready + crons.

### 12. Responsabilidades, Perfil da Equipe e Necessidades de Treinamento

### 12.1. Pessoas e Papéis

Papel

Recursos mínimos

Responsabilidades

Responsável técnico

Aprovar escopo de teste, priorizar riscos, validar correções e aceitar ou reprovar release.

Analista de teste/QA

Planejar casos, executar checklist, registrar defeitos e coletar evidências.

Desenvolvedor backend

Corrigir API, banco, segurança, migrations, jobs e scripts de backend.

Desenvolvedor frontend

Corrigir UI, rotas, estado, integração, responsividade e testes frontend.

Operador/deploy

Configurar Vercel, Neon, variáveis, CORS, crons, health e logs.

Avaliador acadêmico

1+

Conferir documentação, execução demonstrada e aderência ao escopo apresentado.

### 12.2. Perfil da Equipe e Necessidades de Treinamento

Conhecimento de React, Vite, TypeScript, Material UI e testes com Vitest/Testing Library.

Conhecimento de Node.js, Express, JWT, cookies, CORS e arquitetura REST.

Conhecimento de PostgreSQL, migrations, transações, rollback e isolamento por usuário.

Conhecimento de Docker Compose, Vercel, Neon, variáveis de ambiente e logs.

Capacidade de registrar defeitos de forma objetiva: ambiente, passos, esperado, obtido e evidência.

Cuidado com dados pessoais e segredos: nunca publicar tokens, senhas ou URLs com credenciais.

### 13. Matriz de Casos de Teste Prioritários

A matriz abaixo deve ser usada como checklist objetivo para execução manual ou automação incremental.

ID

Área

Procedimento

Resultado esperado

Prioridade

CT-001

Portal público

Abrir landing, alternar tema e navegar para login/cadastro.

Página responsiva, sem erro visual e com chamadas funcionais.

Alta

CT-002

Cadastro

Criar usuário com dados válidos.

Usuário criado e sessão iniciada.

Crítica

CT-003

Cadastro inválido

Enviar e-mail inválido ou senha fora da política.

Erro de validação claro e sem criação de conta.

Alta

CT-004

Login

Autenticar com credenciais válidas.

Access token em memória e refresh cookie HttpOnly.

Crítica

CT-005

Login inválido/rate limit

Repetir senha incorreta.

401/429 conforme regra, sem revelar detalhes sensíveis.

Crítica

CT-006

Refresh/reload

Recarregar app com cookie válido.

Sessão restaurada sem persistir access token no storage.

Crítica

CT-007

Logout

Encerrar sessão atual.

Cookie revogado e área protegida bloqueada.

Crítica

CT-008

Dashboard

Abrir /app/inicio com dados e sem dados.

Resumo, atalhos e estados vazios funcionam.

Alta

CT-009

Hábitos CRUD

Criar, editar, listar e remover hábito.

Registro reflete apenas usuário atual.

Alta

CT-010

Refeições CRUD

Criar refeição com dados nutricionais e filtrar por data/tipo.

Lista e filtros corretos.

Alta

CT-011

Treinos CRUD

Criar treino com tipo, duração, intensidade e data.

Persistência e atualização corretas.

Alta

CT-012

Hidratação

Registrar água, alterar meta e remover registro.

Total diário e meta atualizados corretamente.

Alta

CT-013

Agenda CRUD

Criar evento futuro e editar/remover.

Evento aparece em filtros e próximos eventos.

Alta

CT-014

Notificações

Listar, marcar lida, marcar todas e limpar lidas.

Resumo e lista atualizados.

Alta

CT-015

Exportação CSV

Baixar CSV com dados do usuário.

Arquivo gerado com headers corretos e sem fórmula perigosa.

Alta

CT-016

Exportação PDF

Baixar relatório PDF.

PDF abre e contém dados do usuário correto.

Alta

CT-017

Conta perfil

Atualizar nome e preferências.

Dados persistidos e refletidos na UI.

Alta

CT-018

Troca de senha

Alterar senha com senha atual válida.

Nova senha funciona e política é respeitada.

Crítica

CT-019

Sessões

Listar sessões, encerrar uma e encerrar outras.

Sessão atual preservada quando aplicável e revogadas somem.

Crítica

CT-020

Últimos logins

Consultar/limpar histórico se disponível.

Lista controlada, sem crescimento inútil na UI.

Média

CT-021

Plano e faturas

Simular upgrade/cancelamento e baixar fatura.

Fluxo demo claro, sem cobrança real.

Média

CT-022

Admin acesso

Usuário comum tenta abrir /app/admin.

Acesso negado.

Crítica

CT-023

Admin usuários

Admin lista, busca e seleciona usuário.

Seleção e detalhes funcionam.

Crítica

CT-024

Admin step-up

Executar ação crítica sem e com step-up.

Primeira falha; segunda executa e audita.

Crítica

CT-025

Admin papel/status

Alterar papel/status com motivo.

Transação aplicada, sessões revogadas e auditoria criada.

Crítica

CT-026

Admin manutenção

Preflight e limpeza de lidas/logins/sessões revogadas.

Contagens conferem e rollback em divergência.

Alta

CT-027

Jobs internos

Chamar job sem segredo e com segredo em ambiente seguro.

Sem segredo bloqueia; com segredo executa com lock.

Alta

CT-028

Health/ready

Consultar /health e /health/ready.

Health 200; ready só 200 com banco e schema prontos.

Crítica

CT-029

CORS

Chamar API a partir de origem permitida e externa.

Origem permitida aceita; externa bloqueada.

Crítica

CT-030

Tema claro/escuro

Alternar tema em rotas principais.

Contraste legível e componentes consistentes.

Alta

CT-031

Mobile

Testar 320/768 px.

Menu, cards, dialogs e tabelas sem quebra.

Alta

CT-032

Desktop

Testar 1024/1440 px.

Layout aproveita espaço sem overflow.

Média

CT-033

Acessibilidade básica

Navegar por teclado em login, CRUD e admin.

Foco visível e controles acessíveis.

Alta

CT-034

Build/bundle

Rodar build e budgets.

Build aprovado e sem devBypassMock no bundle.

Crítica

CT-035

Segredos

Rodar scanner e revisar envs.

Nenhum segredo hardcoded ou VITE sensível.

Crítica

### 13.1. Comandos mínimos de evidência

Camada

Comandos

Backend estático

cd backendnpm run checknpm run openapi:checknpm run security:scannpm run test:unitnpm audit --omit=dev --audit-level=high

Backend com banco

cd backendnpm run migrate:reset -- --confirm-resetnpm run migrate:statusnpm run doctornpm run smokenpm run smoke:notificacoesnpm run test:hydrationnpm run regression

Frontend

cd frontendnpm run api:typesnpm run typechecknpm run lintnpm testnpm run buildnpm run bundle:checknpm run bundle:enforcenpm run hardening:auditnpm run hardening:responsive:playwright

Produção/preview não destrutivo

Validar /health, /health/ready, login, reload, logout, CORS, rotas críticas e responsividade sem apagar dados reais.

### 13.2. Decisão final de aceite

Status

Condição

Aprovado

Todos os blockers fechados, gates essenciais verdes e checklist crítico executado.

Aprovado com ressalvas

Falhas médias/baixas documentadas, sem risco de segurança, dados, build, deploy ou apresentação.

Reprovado

Qualquer falha crítica em autenticação, autorização, dados, migrations, build, CORS, readiness, admin ou operação.

Conclusão

Este Plano de Testes v1.0 organiza a validação do Saúde e Bem-Estar com base no estado real do projeto. A aprovação depende de evidências técnicas, execução de fluxos críticos e ausência de defeitos bloqueadores. O documento deve ser atualizado sempre que novas rotas, regras de domínio, tabelas, scripts, integrações ou riscos forem adicionados ao projeto.
