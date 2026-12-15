import { ApiError } from "@/services/api/adapters/httpAdapter";
import type {
  AdminAuditRecord,
  AdminUserRecord,
  DevBypassOptions,
} from "@/services/api/devBypassMock/context";
import {
  ADMIN_SOFT_DELETE_RETENTION_DAYS,
  ADMIN_STEP_UP_TTL_MINUTES,
  DEV_ROOT_USER_ID,
  clone,
  countActiveAdmins,
  ensureEntityFound,
  findAdminUserByEmail,
  findAdminUserById,
  getAdminStepUpState,
  isSoftDeleted,
  mockDb,
  nextId,
  nowIso,
  pushAdminAudit,
  requireStepUp,
  setAdminStepUpState,
} from "@/services/api/devBypassMock/context";

type AdminDomainPayload = {
  senha?: string;
  email?: string;
  papel?: string;
  status?: string;
  motivo?: string;
  canal?: string;
  confirmacao?: string;
  email_confirmacao?: string;
  nivel?: string;
  ciclo?: string;
  acao?: string;
  modulo?: string;
  de?: string;
  ate?: string;
  total_esperado?: number;
};

function asPayload(value: unknown): AdminDomainPayload {
  return typeof value === "object" && value !== null ? (value as AdminDomainPayload) : {};
}

function toPositiveInt(value: unknown, fallback = 1): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) return fallback;
  return parsed;
}

function mapAdminUserRow(user: AdminUserRecord) {
  const activeSessions = (user.sessoes || []).filter((item) => !item.revogada_em).length;
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    role: user.role,
    status_conta: user.status_conta || "active",
    status_conta_motivo: user.status_conta_motivo || "",
    bloqueada_em: user.bloqueada_em || null,
    soft_deleted_em: user.soft_deleted_em || null,
    purge_agendado_em: user.purge_agendado_em || null,
    criado_em: user.criado_em,
    plano: {
      nivel: user.plano?.nivel || "free",
      status: user.plano?.status || "active",
      ciclo: user.plano?.ciclo || "monthly",
    },
    sessoes_ativas: activeSessions,
    total_pago_centavos: Number(user.total_pago_centavos || 0),
  };
}

function mapAdminUserDetail(user: AdminUserRecord) {
  const rootPlan = String(user.id) === DEV_ROOT_USER_ID ? mockDb.conta.plano : null;
  return {
    usuario: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role,
      status_conta: user.status_conta || "active",
      status_conta_motivo: user.status_conta_motivo || "",
      bloqueada_em: user.bloqueada_em || null,
      soft_deleted_em: user.soft_deleted_em || null,
      purge_agendado_em: user.purge_agendado_em || null,
      restaurada_em: user.restaurada_em || null,
      email_pendente: null,
      telefone: "(00) 00000-0000",
      idioma: "pt-BR",
      fuso_horario: "America/Sao_Paulo",
      criado_em: user.criado_em,
    },
    financeiro: {
      plano: {
        nivel: user.plano?.nivel || "free",
        ciclo: user.plano?.ciclo || "monthly",
        status: user.plano?.status || "active",
        fim_teste: null,
        quota: rootPlan?.quota_json || { habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 },
        uso: rootPlan?.uso || { habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 },
      },
      metodo_pagamento: user.metodo_pagamento ? { mascara: user.metodo_pagamento } : null,
      total_pago_centavos: Number(user.total_pago_centavos || 0),
      faturas: clone(user.faturas || []),
    },
    seguranca: {
      sessoes: clone(user.sessoes || []),
      auditoria_login: clone(user.auditoria_login || []),
    },
  };
}

function requireMockReason(payload: AdminDomainPayload): string {
  const reason = String(payload.motivo || "").trim();
  if (reason.length < 8) throw new ApiError("Informe um motivo com pelo menos 8 caracteres.", 400, "VALIDATION_ERROR");
  return reason;
}

function isRootAdminUser(user: AdminUserRecord): boolean {
  return String(user.id) === DEV_ROOT_USER_ID;
}

function isOnOrBefore(value: string | null | undefined, limit: string): boolean {
  if (!value || !limit) return false;
  return String(value).slice(0, 10) <= limit;
}

function isInPeriod(value: string | null | undefined, start: string, end: string): boolean {
  if (!value || !start || !end) return false;
  const date = String(value).slice(0, 10);
  return date >= start && date <= end;
}

function maintenancePreview(user: AdminUserRecord, input: AdminDomainPayload) {
  const action = String(input.acao || "");
  const end = String(input.ate || "");
  const start = String(input.de || "");
  const root = isRootAdminUser(user);
  if (action === "notificacoes_marcar_lidas") {
    const total = root ? mockDb.notificacoes.filter((item) => !item.lida).length : 0;
    return { total, details: { notificacoes: total } };
  }
  if (action === "notificacoes_excluir_lidas") {
    const total = root ? mockDb.notificacoes.filter((item) => item.lida && (!end || isOnOrBefore(item.data_envio, end))).length : 0;
    return { total, details: { notificacoes: total } };
  }
  if (action === "sessoes_excluir_revogadas") {
    const total = (user.sessoes || []).filter((item) => item.revogada_em && isOnOrBefore(item.revogada_em, end)).length;
    return { total, details: { sessoes: total } };
  }
  if (action === "logins_excluir") {
    const total = (user.auditoria_login || []).filter((item) => isOnOrBefore(item.data_login, end)).length;
    return { total, details: { logins: total } };
  }
  if (action === "habitos_desativar") {
    const total = root ? mockDb.habitos.filter((item) => item.ativo).length : 0;
    return { total, details: { habitos: total } };
  }
  if (action === "habitos_excluir_inativos") {
    const total = root ? mockDb.habitos.filter((item) => !item.ativo).length : 0;
    return { total, details: { habitos: total } };
  }
  if (action === "dados_excluir_periodo" && root) {
    const module = String(input.modulo || "");
    if (module === "treinos") return { total: mockDb.treinos.filter((item) => isInPeriod(item.data_hora, start, end)).length, details: { treinos: mockDb.treinos.filter((item) => isInPeriod(item.data_hora, start, end)).length } };
    if (module === "refeicoes") return { total: mockDb.refeicoes.filter((item) => isInPeriod(item.data_hora, start, end)).length, details: { refeicoes: mockDb.refeicoes.filter((item) => isInPeriod(item.data_hora, start, end)).length } };
    if (module === "agenda") return { total: mockDb.agenda.filter((item) => isInPeriod(item.data_evento, start, end)).length, details: { agenda: mockDb.agenda.filter((item) => isInPeriod(item.data_evento, start, end)).length } };
    if (module === "hidratacao") {
      const total = isInPeriod(mockDb.hidratacao.data, start, end) ? 1 : 0;
      return { total, details: { dias: total, logs: 0 } };
    }
  }
  return { total: 0, details: {} };
}

function executeMockMaintenance(user: AdminUserRecord, input: AdminDomainPayload) {
  const preview = maintenancePreview(user, input);
  const action = String(input.acao || "");
  const end = String(input.ate || "");
  const start = String(input.de || "");
  const root = isRootAdminUser(user);
  if (action === "notificacoes_marcar_lidas" && root) mockDb.notificacoes.forEach((item) => { item.lida = true; });
  if (action === "notificacoes_excluir_lidas" && root) mockDb.notificacoes = mockDb.notificacoes.filter((item) => !item.lida || (end && !isOnOrBefore(item.data_envio, end)));
  if (action === "sessoes_excluir_revogadas") user.sessoes = (user.sessoes || []).filter((item) => !item.revogada_em || !isOnOrBefore(item.revogada_em, end));
  if (action === "logins_excluir") user.auditoria_login = (user.auditoria_login || []).filter((item) => !isOnOrBefore(item.data_login, end));
  if (action === "habitos_desativar" && root) mockDb.habitos.forEach((item) => { item.ativo = false; });
  if (action === "habitos_excluir_inativos" && root) mockDb.habitos = mockDb.habitos.filter((item) => item.ativo);
  if (action === "dados_excluir_periodo" && root) {
    const module = String(input.modulo || "");
    if (module === "treinos") mockDb.treinos = mockDb.treinos.filter((item) => !isInPeriod(item.data_hora, start, end));
    if (module === "refeicoes") mockDb.refeicoes = mockDb.refeicoes.filter((item) => !isInPeriod(item.data_hora, start, end));
    if (module === "agenda") mockDb.agenda = mockDb.agenda.filter((item) => !isInPeriod(item.data_evento, start, end));
    if (module === "hidratacao" && isInPeriod(mockDb.hidratacao.data, start, end)) mockDb.hidratacao.consumido_ml = 0;
  }
  return preview;
}

export function filterAdminAudit(
  query: URLSearchParams,
  seed: AdminAuditRecord[] = []
): AdminAuditRecord[] {
  const acao = String(query.get("acao") || "").trim().toLowerCase();
  const status = String(query.get("status") || "").trim().toUpperCase();
  const adminId = String(query.get("admin_id") || "").trim();
  const alvoId = String(query.get("alvo_id") || "").trim();
  const de = String(query.get("de") || "").trim();
  const ate = String(query.get("ate") || "").trim();

  let filtered = [...seed];
  if (acao) {
    filtered = filtered.filter((item) => String(item.acao || "").toLowerCase() === acao);
  }
  if (status) {
    filtered = filtered.filter((item) => String(item.status || "").toUpperCase() === status);
  }
  if (adminId) {
    filtered = filtered.filter((item) => String(item.admin?.id || "") === adminId);
  }
  if (alvoId) {
    filtered = filtered.filter((item) => String(item.alvo?.id || "") === alvoId);
  }
  if (de) {
    const start = new Date(`${de}T00:00:00`).getTime();
    if (Number.isFinite(start)) {
      filtered = filtered.filter((item) => {
        const createdAt = new Date(item.criado_em).getTime();
        return Number.isFinite(createdAt) && createdAt >= start;
      });
    }
  }
  if (ate) {
    const end = new Date(`${ate}T23:59:59`).getTime();
    if (Number.isFinite(end)) {
      filtered = filtered.filter((item) => {
        const createdAt = new Date(item.criado_em).getTime();
        return Number.isFinite(createdAt) && createdAt <= end;
      });
    }
  }

  return filtered;
}

export function handleAdmin(
  path: string,
  method: string,
  query: URLSearchParams,
  body: unknown,
  options: DevBypassOptions = {}
) {
  const payload = asPayload(body);

  if (path === "/admin/step-up/confirmar-senha" && method === "POST") {
    const senha = String(payload.senha || "");
    if (!senha) {
      throw new ApiError("Senha de confirmacao invalida.", 400, "VALIDATION_ERROR");
    }

    const expiresAt = Date.now() + ADMIN_STEP_UP_TTL_MINUTES * 60 * 1000;
    setAdminStepUpState({
      token: nextId("step_up"),
      expiresAt,
    });

    pushAdminAudit({
      action: "admin.step_up.confirmado",
      details: {
        ttl_minutos: ADMIN_STEP_UP_TTL_MINUTES,
      },
    });

    return {
      step_up_token: getAdminStepUpState().token,
      expira_em: new Date(expiresAt).toISOString(),
    };
  }

  if (path === "/admin/resumo" && method === "GET") {
    const totalUsers = mockDb.admin_usuarios.length;
    const totalAdmins = countActiveAdmins();
    const totalBloqueados = mockDb.admin_usuarios.filter(
      (item) => String(item.status_conta || "").toLowerCase() === "blocked"
    ).length;
    const totalSoftDeleted = mockDb.admin_usuarios.filter(
      (item) => String(item.status_conta || "").toLowerCase() === "soft_deleted"
    ).length;
    const totalActiveSessions = mockDb.admin_usuarios.reduce(
      (acc, item) => acc + (item.sessoes || []).filter((s) => !s.revogada_em).length,
      0
    );
    const allInvoices = mockDb.admin_usuarios.flatMap((item) => item.faturas || []);
    const receitaPaga = allInvoices
      .filter((invoice) => String(invoice.status || "").toLowerCase() === "paid")
      .reduce((acc, invoice) => acc + Number(invoice.valor_centavos || 0), 0);
    const receitaPendente = allInvoices
      .filter((invoice) => String(invoice.status || "").toLowerCase() === "pending")
      .reduce((acc, invoice) => acc + Number(invoice.valor_centavos || 0), 0);

    const byPlan = new Map<string, number>();
    for (const user of mockDb.admin_usuarios) {
      const nivel = String(user.plano?.nivel || "free");
      byPlan.set(nivel, Number(byPlan.get(nivel) || 0) + 1);
    }

    const usersWithManySessions = mockDb.admin_usuarios
      .map((item) => ({ id: item.id, nome: item.nome, email: item.email, total_sessoes_ativas: (item.sessoes || []).filter((session) => !session.revogada_em).length }))
      .filter((item) => item.total_sessoes_ativas >= 5)
      .slice(0, 5);
    const pendingInvoices = mockDb.admin_usuarios.flatMap((item) =>
      (item.faturas || []).filter((invoice) => invoice.status === "pending").map((invoice) => ({
        ...invoice, usuario_id: item.id, nome: item.nome, email: item.email,
      }))
    ).slice(0, 10);
    const alerts = [
      ...(totalBloqueados ? [{ tipo: "contas_bloqueadas", severidade: "warning", titulo: "Contas bloqueadas", mensagem: "Existem contas que precisam de revisão.", total: totalBloqueados }] : []),
      ...(pendingInvoices.length ? [{ tipo: "faturas_pendentes", severidade: "warning", titulo: "Faturas pendentes", mensagem: "Existem cobranças aguardando regularização.", total: pendingInvoices.length }] : []),
    ];

    return {
      total_usuarios: totalUsers,
      total_bloqueados: totalBloqueados,
      total_soft_deleted: totalSoftDeleted,
      total_admins: totalAdmins,
      total_sessoes_ativas: totalActiveSessions,
      total_faturas: allInvoices.length,
      receita_paga_centavos: receitaPaga,
      receita_pendente_centavos: receitaPendente,
      distribuicao_planos: [...byPlan.entries()].map(([nivel, total]) => ({ nivel, total })),
      alertas: alerts,
      usuarios_muitas_sessoes: usersWithManySessions,
      soft_deleted_proximos_purge: mockDb.admin_usuarios.filter((item) => isSoftDeleted(item) && item.purge_agendado_em).slice(0, 10).map((item) => ({ id: item.id, nome: item.nome, email: item.email, purge_agendado_em: item.purge_agendado_em })),
      faturas_pendentes: pendingInvoices,
      auditoria_recente: clone(mockDb.admin_auditoria.slice(0, 10)),
    };
  }

  if (path === "/admin/usuarios" && method === "GET") {
    const termo = String(query.get("termo") || "").trim().toLowerCase();
    const papel = String(query.get("papel") || "").trim().toLowerCase();
    const statusPlano = String(query.get("status_plano") || "").trim().toLowerCase();
    const statusConta = String(query.get("status_conta") || "").trim().toLowerCase();
    const incluirExcluidos =
      String(query.get("incluir_excluidos") || "").trim().toLowerCase() === "true";
    const pagina = toPositiveInt(query.get("pagina"), 1);
    const limite = toPositiveInt(query.get("limite"), 25);

    let base = [...mockDb.admin_usuarios];
    if (!incluirExcluidos) {
      base = base.filter((item) => !isSoftDeleted(item));
    }
    if (termo) {
      base = base.filter((item) => {
        const target = `${item.id} ${item.nome} ${item.email}`.toLowerCase();
        return target.includes(termo);
      });
    }
    if (papel) {
      base = base.filter((item) => String(item.role || "").toLowerCase() === papel);
    }
    if (statusPlano) {
      base = base.filter((item) => String(item.plano?.status || "").toLowerCase() === statusPlano);
    }
    if (statusConta) {
      base = base.filter((item) => String(item.status_conta || "").toLowerCase() === statusConta);
    }

    const total = base.length;
    const start = (pagina - 1) * limite;
    const paged = base.slice(start, start + limite);

    return {
      items: paged.map(mapAdminUserRow),
      total,
      pagina,
      limite,
      total_paginas: Math.max(1, Math.ceil(total / limite)),
    };
  }

  const userDetailMatch = path.match(/^\/admin\/usuarios\/([^/]+)$/);
  if (userDetailMatch && method === "GET") {
    const userId = userDetailMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    return mapAdminUserDetail(user);
  }

  const diagnosticMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/diagnostico$/);
  if (diagnosticMatch && method === "GET") {
    const user = findAdminUserById(diagnosticMatch[1] || "");
    ensureEntityFound(user, "usuario");
    const root = isRootAdminUser(user);
    const invoicesByStatus = (user.faturas || []).reduce<Record<string, number>>((acc, item) => {
      acc[item.status] = Number(acc[item.status] || 0) + 1;
      return acc;
    }, {});
    const activeSessions = (user.sessoes || []).filter((item) => !item.revogada_em).length;
    return {
      notificacoes: {
        total: root ? mockDb.notificacoes.length : 0,
        lidas: root ? mockDb.notificacoes.filter((item) => item.lida).length : 0,
        nao_lidas: root ? mockDb.notificacoes.filter((item) => !item.lida).length : 0,
      },
      sessoes: { ativas: activeSessions, revogadas: (user.sessoes || []).length - activeSessions },
      logins: { total: (user.auditoria_login || []).length },
      faturas: { total: (user.faturas || []).length, por_status: invoicesByStatus },
      habitos: { ativos: root ? mockDb.habitos.filter((item) => item.ativo).length : 0, inativos: root ? mockDb.habitos.filter((item) => !item.ativo).length : 0 },
      treinos: { total: root ? mockDb.treinos.length : 0 },
      refeicoes: { total: root ? mockDb.refeicoes.length : 0 },
      agenda: { futuros: root ? mockDb.agenda.filter((item) => item.data_evento >= new Date().toISOString().slice(0, 10)).length : 0, passados: root ? mockDb.agenda.filter((item) => item.data_evento < new Date().toISOString().slice(0, 10)).length : 0 },
      hidratacao: { dias: root ? 1 : 0, registros: root && mockDb.hidratacao.consumido_ml ? 1 : 0 },
      alertas: [
        ...(activeSessions >= 5 ? [{ tipo: "muitas_sessoes", severidade: "warning", mensagem: "Usuário possui cinco ou mais sessões ativas." }] : []),
        ...(Number(invoicesByStatus["pending"] || 0) ? [{ tipo: "faturas_pendentes", severidade: "warning", mensagem: "Usuário possui faturas pendentes." }] : []),
      ],
      auditoria_recente: clone(mockDb.admin_auditoria.filter((item) => String(item.alvo?.id || "") === String(user.id)).slice(0, 10)),
    };
  }

  const maintenancePreflightMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/manutencao\/preflight$/);
  if (maintenancePreflightMatch && method === "POST") {
    const user = findAdminUserById(maintenancePreflightMatch[1] || "");
    ensureEntityFound(user, "usuario");
    const preview = maintenancePreview(user, payload);
    const destructive = !["notificacoes_marcar_lidas", "habitos_desativar"].includes(String(payload.acao || ""));
    return { acao: payload.acao, total_afetado: preview.total, detalhes: preview.details, destrutiva: destructive, confirmacao_exigida: destructive };
  }

  const maintenanceRoutes = [
    { regex: /^\/admin\/usuarios\/([^/]+)\/manutencao\/notificacoes\/marcar-lidas$/, method: "PUT", action: "notificacoes_marcar_lidas" },
    { regex: /^\/admin\/usuarios\/([^/]+)\/manutencao\/notificacoes\/lidas$/, method: "DELETE", action: "notificacoes_excluir_lidas" },
    { regex: /^\/admin\/usuarios\/([^/]+)\/manutencao\/logins$/, method: "DELETE", action: "logins_excluir" },
    { regex: /^\/admin\/usuarios\/([^/]+)\/manutencao\/sessoes-revogadas$/, method: "DELETE", action: "sessoes_excluir_revogadas" },
    { regex: /^\/admin\/usuarios\/([^/]+)\/manutencao\/limpeza-dados$/, method: "POST", action: "" },
  ];
  for (const route of maintenanceRoutes) {
    const match = path.match(route.regex);
    if (!match || method !== route.method) continue;
    requireStepUp(options);
    const user = findAdminUserById(match[1] || "");
    ensureEntityFound(user, "usuario");
    const input: AdminDomainPayload = route.action ? { ...payload, acao: route.action } : { ...payload };
    const reason = String(input.motivo || "").trim();
    if (reason.length < 8) throw new ApiError("Motivo obrigatorio para manutencao.", 400, "VALIDATION_ERROR");
    const preview = maintenancePreview(user, input);
    if (Number(input.total_esperado) !== preview.total) throw new ApiError("A quantidade mudou. Execute a previa novamente.", 409, "PREFLIGHT_DESATUALIZADO");
    const destructive = !["notificacoes_marcar_lidas", "habitos_desativar"].includes(String(input.acao || ""));
    if (destructive && (String(input.confirmacao || "").toUpperCase() !== "LIMPAR" || String(input.email_confirmacao || "").toLowerCase() !== String(user.email).toLowerCase())) {
      throw new ApiError("Confirmacao da limpeza invalida.", 400, "CONFIRMACAO_INVALIDA");
    }
    const result = executeMockMaintenance(user, input);
    pushAdminAudit({
      action: `admin.manutencao.${input.acao}`,
      targetUser: user,
      details: { motivo: reason, de: input.de || "", ate: input.ate || "", total_revogadas: result.total },
    });
    return { sucesso: true, mensagem: "Manutencao executada com sucesso.", total_afetado: result.total, detalhes: result.details };
  }

  const roleMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/papel$/);
  if (roleMatch && method === "PUT") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = roleMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (isSoftDeleted(user)) {
      throw new ApiError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
    }
    const papel = String(payload.papel || "").toLowerCase();
    if (!["user", "admin"].includes(papel)) {
      throw new ApiError("Papel invalido.", 400, "VALIDATION_ERROR");
    }
    if (String(user.id) === DEV_ROOT_USER_ID && user.role === "admin" && papel === "user") {
      throw new ApiError(
        "Nao e permitido remover o proprio papel admin.",
        400,
        "OPERACAO_NAO_PERMITIDA"
      );
    }
    if (
      String(user.role || "").toLowerCase() === "admin" &&
      papel === "user" &&
      String(user.status_conta || "").toLowerCase() === "active" &&
      countActiveAdmins(user.id) <= 0
    ) {
      throw new ApiError(
        "Nao e permitido remover o ultimo administrador ativo.",
        400,
        "ULTIMO_ADMIN"
      );
    }
    const previousRole = user.role;
    user.role = papel;
    pushAdminAudit({
      action: "admin.usuario.papel_atualizado",
      targetUser: user,
      details: {
        de: previousRole,
        para: papel,
        motivo: reason,
      },
    });
    return {
      mensagem: "Papel atualizado com sucesso.",
      usuario: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
      },
    };
  }

  const statusMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/status$/);
  if (statusMatch && method === "PUT") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = statusMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (String(user.status_conta || "").toLowerCase() === "soft_deleted") {
      throw new ApiError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
    }

    const status = String(payload.status || "").toLowerCase();
    if (!["active", "blocked"].includes(status)) {
      throw new ApiError("Status de conta invalido para atualizacao.", 400, "VALIDATION_ERROR");
    }
    if (String(user.id) === DEV_ROOT_USER_ID && status === "blocked") {
      throw new ApiError("Nao e permitido bloquear a propria conta.", 400, "OPERACAO_NAO_PERMITIDA");
    }
    if (
      String(user.role || "").toLowerCase() === "admin" &&
      String(user.status_conta || "").toLowerCase() === "active" &&
      status === "blocked" &&
      countActiveAdmins(user.id) <= 0
    ) {
      throw new ApiError("Nao e permitido bloquear o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
    }
    const previousStatus = String(user.status_conta || "").toLowerCase() || "active";
    user.status_conta = status;
    user.status_conta_motivo = String(payload.motivo || "").trim();
    user.bloqueada_em = status === "blocked" ? nowIso() : null;
    user.restaurada_em = status === "active" ? nowIso() : null;
    user.soft_deleted_em = null;
    user.purge_agendado_em = null;

    if (status === "blocked") {
      for (const session of user.sessoes || []) {
        if (!session.revogada_em) {
          session.revogada_em = nowIso();
          session.motivo_revogacao = "admin_bloqueio_manual";
        }
      }
    }

    pushAdminAudit({
      action: "admin.usuario.status_conta_atualizado",
      targetUser: user,
      details: {
        de: previousStatus,
        para: status,
        motivo: reason,
      },
    });

    return {
      mensagem: "Status da conta atualizado com sucesso.",
      usuario: {
        id: user.id,
        status_conta: user.status_conta,
        status_conta_motivo: user.status_conta_motivo,
        bloqueada_em: user.bloqueada_em,
      },
    };
  }

  const revokeMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/sessoes\/revogar-todas$/);
  if (revokeMatch && method === "POST") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = revokeMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (isSoftDeleted(user)) {
      throw new ApiError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
    }
    let totalRevogadas = 0;
    for (const session of user.sessoes || []) {
      if (!session.revogada_em) {
        totalRevogadas += 1;
        session.revogada_em = nowIso();
        session.motivo_revogacao = "admin_revogacao_manual";
      }
    }
    pushAdminAudit({
      action: "admin.usuario.sessoes_revogadas",
      targetUser: user,
      details: {
        total_revogadas: totalRevogadas,
        motivo: reason,
      },
    });
    return { mensagem: "Sessoes do usuario revogadas com sucesso.", total_revogadas: totalRevogadas };
  }

  const deleteMatch = path.match(/^\/admin\/usuarios\/([^/]+)$/);
  if (deleteMatch && method === "DELETE") {
    requireStepUp(options);
    const userId = deleteMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (String(user.id) === DEV_ROOT_USER_ID) {
      throw new ApiError(
        "Nao e permitido excluir a propria conta por este endpoint.",
        400,
        "OPERACAO_NAO_PERMITIDA"
      );
    }

    if (isSoftDeleted(user)) {
      return {
        mensagem: "Usuario ja esta em soft delete.",
        usuario: {
          id: user.id,
          status_conta: user.status_conta,
          purge_agendado_em: user.purge_agendado_em,
        },
      };
    }

    const confirmacao = String(payload.confirmacao || "").toUpperCase();
    const emailConfirmacao = String(payload.email_confirmacao || "").toLowerCase().trim();
    const motivo = String(payload.motivo || "").trim();
    if (confirmacao !== "EXCLUIR" || emailConfirmacao !== String(user.email || "").toLowerCase()) {
      throw new ApiError("Confirmacao invalida para exclusao.", 400, "VALIDATION_ERROR");
    }
    if (motivo.length < 8) {
      throw new ApiError("Motivo obrigatorio para soft delete.", 400, "VALIDATION_ERROR");
    }

    if (
      String(user.role || "").toLowerCase() === "admin" &&
      String(user.status_conta || "").toLowerCase() === "active" &&
      countActiveAdmins(user.id) <= 0
    ) {
      throw new ApiError("Nao e permitido remover o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
    }

    const now = Date.now();
    user.status_conta = "soft_deleted";
    user.status_conta_motivo = motivo;
    user.soft_deleted_em = new Date(now).toISOString();
    user.purge_agendado_em = new Date(
      now + ADMIN_SOFT_DELETE_RETENTION_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();
    user.restaurada_em = null;
    user.bloqueada_em = null;
    for (const session of user.sessoes || []) {
      if (!session.revogada_em) {
        session.revogada_em = nowIso();
        session.motivo_revogacao = "admin_soft_delete";
      }
    }

    pushAdminAudit({
      action: "admin.usuario.soft_delete",
      targetUser: user,
      details: {
        email_alvo: user.email,
        confirmacao: "dupla",
        motivo,
        retencao_dias: ADMIN_SOFT_DELETE_RETENTION_DAYS,
        purge_agendado_em: user.purge_agendado_em,
      },
    });
    return {
      mensagem: "Usuario movido para soft delete com sucesso.",
      usuario: {
        id: user.id,
        status_conta: user.status_conta,
        soft_deleted_em: user.soft_deleted_em,
        purge_agendado_em: user.purge_agendado_em,
      },
    };
  }

  const restoreMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/restaurar$/);
  if (restoreMatch && method === "POST") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = restoreMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (!isSoftDeleted(user)) {
      throw new ApiError("Apenas contas em soft delete podem ser restauradas.", 400, "OPERACAO_NAO_PERMITIDA");
    }
    const purgeAt = user.purge_agendado_em ? new Date(user.purge_agendado_em).getTime() : 0;
    if (purgeAt && Date.now() >= purgeAt) {
      throw new ApiError("Janela de restauracao expirada para este usuario.", 400, "JANELA_RESTAURACAO_EXPIRADA");
    }
    user.status_conta = "active";
    user.status_conta_motivo = reason;
    user.soft_deleted_em = null;
    user.purge_agendado_em = null;
    user.bloqueada_em = null;
    user.restaurada_em = nowIso();

    pushAdminAudit({
      action: "admin.usuario.restaurado",
      targetUser: user,
      details: {
        motivo: user.status_conta_motivo || null,
      },
    });

    return {
      mensagem: "Conta restaurada com sucesso.",
      usuario: {
        id: user.id,
        status_conta: user.status_conta,
      },
    };
  }

  const resetPasswordMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/resetar-senha$/);
  if (resetPasswordMatch && method === "POST") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = resetPasswordMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (isSoftDeleted(user)) {
      throw new ApiError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
    }

    pushAdminAudit({
      action: "admin.usuario.reset_senha_disparado",
      targetUser: user,
      details: {
        canal: String(payload.canal || "web"),
        motivo: reason,
      },
    });

    return {
      mensagem: "Fluxo de redefinicao de senha disparado para o usuario.",
    };
  }

  if (path === "/admin/administradores/convidar" && method === "POST") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const email = String(payload.email || "").trim().toLowerCase();
    if (!email) throw new ApiError("Informe um e-mail valido para convite.", 400, "VALIDATION_ERROR");

    const user = findAdminUserByEmail(email);
    if (!user) throw new ApiError("Usuario nao encontrado para convite.", 404, "NOT_FOUND");
    if (isSoftDeleted(user)) {
      throw new ApiError("Nao e possivel promover usuario em soft delete.", 400, "CONTA_SOFT_DELETE");
    }
    if (String(user.role).toLowerCase() === "admin") {
      throw new ApiError("Usuario ja possui papel de administrador.", 409, "USUARIO_JA_ADMIN");
    }
    const previousRole = user.role;
    user.role = "admin";
    pushAdminAudit({
      action: "admin.administrador.convidado",
      targetUser: user,
      details: { email, papel_anterior: previousRole, papel_atual: "admin", motivo: reason },
    });

    return {
      mensagem:
        previousRole === "admin"
          ? "Usuario ja possui papel de administrador."
          : "Administrador promovido com sucesso.",
      usuario: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
      },
    };
  }

  const planMatch = path.match(/^\/admin\/usuarios\/([^/]+)\/plano$/);
  if (planMatch && method === "PUT") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const userId = planMatch[1] || "";
    const user = findAdminUserById(userId);
    ensureEntityFound(user, "usuario");
    if (isSoftDeleted(user)) {
      throw new ApiError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
    }
    const previous = clone(user.plano || {});
    const nextStatus = String(payload.status || user.plano?.status || "active").toLowerCase();
    if (!["active", "canceled", "past_due"].includes(nextStatus)) throw new ApiError("Status de plano invalido.", 400, "VALIDATION_ERROR");
    user.plano = {
      nivel: String(payload.nivel || user.plano?.nivel || "free").toLowerCase(),
      ciclo: String(payload.ciclo || user.plano?.ciclo || "monthly").toLowerCase(),
      status: nextStatus,
    };

    pushAdminAudit({
      action: "admin.usuario.plano_atualizado",
      targetUser: user,
      details: {
        motivo: reason,
        antes: previous,
        depois: clone(user.plano),
      },
    });

    return {
      mensagem: "Plano do usuario atualizado com sucesso.",
      plano: clone(user.plano),
    };
  }

  const invoiceStatusMatch = path.match(/^\/admin\/faturas\/([^/]+)\/status$/);
  if (invoiceStatusMatch && method === "PUT") {
    requireStepUp(options);
    const reason = requireMockReason(payload);
    const invoiceId = String(invoiceStatusMatch[1] || "");
    const owner = mockDb.admin_usuarios.find((item) =>
      (item.faturas || []).some((fatura) => String(fatura.id) === invoiceId)
    );
    ensureEntityFound(owner, "fatura");
    const invoice = (owner.faturas || []).find((fatura) => String(fatura.id) === invoiceId);
    ensureEntityFound(invoice, "fatura");
    const previousStatus = String(invoice.status || "").toLowerCase();
    const nextStatus = String(payload.status || "").toLowerCase();
    if (!nextStatus) {
      throw new ApiError("Status de fatura invalido.", 400, "VALIDATION_ERROR");
    }
    invoice.status = nextStatus;
    pushAdminAudit({
      action: "admin.fatura.status_atualizado",
      targetUser: owner,
      details: {
        motivo: reason,
        de: previousStatus,
        para: nextStatus,
        fatura_id: invoice.id,
      },
    });

    return {
      mensagem: "Status da fatura atualizado com sucesso.",
      fatura: {
        id: invoice.id,
        usuario_id: owner.id,
        status: invoice.status,
        data_fatura: invoice.data_fatura,
      },
    };
  }

  if (path === "/admin/auditoria" && method === "GET") {
    const pagina = toPositiveInt(query.get("pagina"), 1);
    const limite = toPositiveInt(query.get("limite"), 25);
    const filtered = filterAdminAudit(query, mockDb.admin_auditoria);

    const total = filtered.length;
    const start = (pagina - 1) * limite;
    const items = filtered.slice(start, start + limite);
    return { items: clone(items), total, pagina, limite, total_paginas: Math.max(1, Math.ceil(total / limite)) };
  }

  return null;
}
