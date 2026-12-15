export const DEV_BYPASS_MOCK_CONTRACTS = Object.freeze({
  auth: Object.freeze([
    "GET /autenticacao/eu",
    "POST /autenticacao/login",
    "POST /autenticacao/cadastro",
    "POST /autenticacao/esqueci-senha",
    "POST /autenticacao/redefinir-senha",
    "POST /autenticacao/confirmar-email",
  ]),
  entities: Object.freeze([
    "GET|POST /habitos",
    "PUT|DELETE /habitos/:id",
    "GET|POST /refeicoes",
    "PUT|DELETE /refeicoes/:id",
    "GET|POST /treinos",
    "PUT|DELETE /treinos/:id",
    "GET|POST /agenda",
    "PUT|DELETE /agenda/:id",
  ]),
  notifications: Object.freeze([
    "GET /notificacoes",
    "GET /notificacoes/resumo",
    "PUT /notificacoes/lidas",
    "DELETE /notificacoes/lidas",
    "PUT /notificacoes/:id/lida",
  ]),
  hydration: Object.freeze([
    "GET|POST /hidratacao",
    "PUT /hidratacao/meta",
  ]),
  account: Object.freeze([
    "GET|DELETE /conta",
    "PUT /conta/perfil",
    "PUT /conta/email",
    "POST /conta/seguranca/senha",
    "DELETE /conta/seguranca/logins",
    "PUT /conta/notificacoes",
    "POST /conta/plano/upgrade",
    "POST /conta/plano/cancelar",
    "GET|DELETE /conta/sessoes",
    "DELETE /conta/sessoes/:id",
    "DELETE /conta/faturas",
  ]),
  admin: Object.freeze([
    "POST /admin/step-up/confirmar-senha",
    "GET /admin/resumo",
    "GET /admin/usuarios",
    "GET /admin/usuarios/:id",
    "GET /admin/usuarios/:id/diagnostico",
    "POST /admin/usuarios/:id/manutencao/preflight",
    "PUT /admin/usuarios/:id/manutencao/notificacoes/marcar-lidas",
    "DELETE /admin/usuarios/:id/manutencao/notificacoes/lidas",
    "DELETE /admin/usuarios/:id/manutencao/logins",
    "DELETE /admin/usuarios/:id/manutencao/sessoes-revogadas",
    "POST /admin/usuarios/:id/manutencao/limpeza-dados",
    "PUT /admin/usuarios/:id/papel",
    "PUT /admin/usuarios/:id/status",
    "POST /admin/usuarios/:id/sessoes/revogar-todas",
    "DELETE /admin/usuarios/:id",
    "POST /admin/usuarios/:id/restaurar",
    "POST /admin/usuarios/:id/resetar-senha",
    "POST /admin/administradores/convidar",
    "PUT /admin/usuarios/:id/plano",
    "PUT /admin/faturas/:id/status",
    "GET /admin/auditoria",
  ]),
  download: Object.freeze([
    "GET /admin/auditoria/exportar",
    "GET /exportacao/csv",
    "GET /exportacao/pdf",
    "GET /conta/faturas/:id/pdf",
  ]),
});

export function listDevBypassContractHints() {
  return Object.entries(DEV_BYPASS_MOCK_CONTRACTS).flatMap(([domain, endpoints]) =>
    endpoints.map((endpoint) => `${domain}: ${endpoint}`)
  );
}
