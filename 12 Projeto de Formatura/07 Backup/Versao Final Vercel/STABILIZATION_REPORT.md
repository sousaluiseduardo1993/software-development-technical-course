# Relatório de estabilização e pré-deploy

Atualizado em 2026-07-06. Escopo: estabilização local e publicação de produção na Vercel.

## Decisão atual

**DEPLOY DE PRODUÇÃO APROVADO PARA O ESCOPO PRINCIPAL.** Frontend, API, banco, autenticação, CRUDs e jobs estão publicados e validados. SMTP continua explicitamente fora do escopo.

## Matriz de gates

| Gate | Estado | Evidência / ação pendente |
|---|---|---|
| Node.js 22.x | Verde | Projetos frontend e backend fixados em Node.js 22.x nas configurações da Vercel. |
| Backend: sintaxe/imports/arquitetura | Verde | `npm run check`: 119 arquivos. |
| OpenAPI | Verde localmente | 64 caminhos e 77 operações; comparação bidirecional de método+caminho com Express. |
| Segurança e dependências backend | Verde | Scan sem segredo hardcoded; audit com 0 vulnerabilidades. |
| Backend unitário | Verde | Testes focados de autenticação, cookies, sessões, schema e política de senha. |
| Frontend: tipos e lint | Verde | TypeScript e ESLint sem erros. |
| Frontend: testes | Verde | 44 arquivos e 147 testes. |
| Build e bundle | Verde | Build aprovado, sem chunk `devBypassMock`; budgets individuais e total aprovados. |
| Auditoria estrutural | Verde com observações | Sem blockers críticos; heurísticas ainda apontam componentes pesados e props instáveis não bloqueantes. |
| Responsividade/visual | Verde | Playwright local e smoke de produção aprovados em 320/768/1024/1440. |
| PostgreSQL gerenciado | Verde com divergência documentada | Neon São Paulo provisionou PostgreSQL 17.10; migrations 001–005, status e doctor aprovados. |
| SMTP real | Fora do escopo | Sem provedor/credenciais; recuperação e confirmação por e-mail permanecem desativadas. |
| Hosts finais, CORS e HTTPS | Verde | Frontend e backend Vercel ativos; os três aliases estáveis do frontend são aceitos e origem externa é rejeitada com 403. |
| Jobs Vercel | Verde | Três crons diários registrados e disparados manualmente pela Vercel CLI. |
| Recuperação do banco | Acompanhamento operacional | Neon fornece recuperação gerenciada; um exercício dedicado de restore ainda deve ser agendado. |
| Commit-base | Verde | Base inicial registrada localmente; nenhum push foi executado. |

## Correções implementadas

- Refresh token somente em cookie `HttpOnly`; login/cadastro/refresh não o expõem no JSON e `/autenticacao/eu` não altera cookies.
- Access token somente em memória, restauração por refresh cookie e remoção da persistência/keys legadas de sessão.
- Rate limits separados por fluxo sensível de autenticação.
- Sessão atual identificada e protegida; “encerrar outras” preserva o acesso atual.
- Alterações administrativas críticas usam uma transação externa única, com lock, regra do último admin, mutação, revogação e auditoria.
- Role, bloqueio, exclusão e senha revogam sessões e refresh tokens; reset administrativo propaga falha real de SMTP.
- Preflight e manutenção são atômicos e fazem rollback quando a quantidade esperada diverge.
- Job transacional de retenção e migration `004_security_retention_indexes.sql` adicionados.
- OpenAPI cobre todas as rotas e alimenta DTOs de autenticação, perfil e sessões do frontend.
- Timeout/cancelamento preservam códigos 408/499, dialogs têm backdrop transparente bloqueante e textos de senha seguem a política global de 6 a 72 caracteres.
- Mock de desenvolvimento é eliminado do build; o gate reprova qualquer chunk `devBypassMock`.
- Headers de segurança e `VITE_SUPPORT_EMAIL` foram documentados para o frontend.

## Critério para aprovação

Manter os gates verdes, acompanhar logs e consumo do plano gratuito e executar periodicamente um exercício de recuperação do Neon. Para habilitar fluxos de e-mail, configurar um provedor SMTP completo e repetir os smokes correspondentes.

## Evidência de produção

- Frontend: `https://saudeebemestar-luis-senacdf-frontend.vercel.app`;
- Backend: `https://saudeebemestar-luis-senacdf-backend.vercel.app`;
- `/health` e `/health/ready`: HTTP 200, banco pronto na migration `005`;
- administrador inicial criado de forma idempotente;
- login, refresh por cookie `HttpOnly; Secure; SameSite=None`, reload, painel administrativo e logout aprovados;
- criar/listar/atualizar/remover aprovados para hábitos, refeições, treinos, agenda e hidratação;
- 15 testes backend e 149 testes frontend aprovados, sem vulnerabilidades de auditoria.
