import { ApiError } from "@/services/api/adapters/httpAdapter";
import { isDevBypassEnabled } from "@/services/config/devBypass";
import type { AdminAuditDetailsDto } from "@/types/api";
import type { Identifier } from "@/types/global";

export const DEV_BYPASS_ENABLED = isDevBypassEnabled();

let idCounter = 1000;
export const ADMIN_SOFT_DELETE_RETENTION_DAYS = 30;
export const ADMIN_STEP_UP_TTL_MINUTES = 10;
export const DEV_ROOT_USER_ID = "dev-local-user";
export const DEV_ROOT_USER_NAME = "Acesso Local";
export const DEV_ROOT_USER_EMAIL = "local@dev.local";
export const DEV_BYPASS_TOKEN = "dev-bypass-token";

export type AdminStepUpState = {
  token: string;
  expiresAt: number;
};

export type DevBypassOptions = {
  headers?: Record<string, string | undefined>;
};

export type HabitRecord = {
  id: string;
  titulo: string;
  horario: string;
  ativo: boolean;
};

export type MealRecord = {
  id: string;
  titulo: string;
  tipo_refeicao: string;
  calorias: number;
  data_hora: string;
  descricao: string;
  observacao: string;
};

export type WorkoutRecord = {
  id: string;
  tipo: string;
  grupo_muscular: string;
  duracao_min: number;
  data_hora: string;
  observacao: string;
};

export type AgendaRecord = {
  id: string;
  titulo: string;
  descricao: string;
  data_evento: string;
  hora_evento: string;
};

export type HydrationRecord = {
  meta_diaria_ml: number;
  consumido_ml: number;
  data: string;
};

export type NotificationRecord = {
  id: string;
  titulo: string;
  mensagem: string;
  tipo: string;
  categoria: string;
  lida: boolean;
  data_envio: string;
};

export type AccountProfileRecord = {
  nome: string;
  email: string;
  telefone: string;
  idioma: string;
  fuso_horario: string;
};

export type AccountPlanRecord = {
  nivel: string;
  ciclo: string;
  status: string;
  fim_teste: string | null;
  quota_json: {
    habitos: number;
    refeicoes: number;
    treinos: number;
    agenda: number;
  };
  uso: {
    habitos: number;
    refeicoes: number;
    treinos: number;
    agenda: number;
  };
};

export type AccountInvoiceRecord = {
  id: Identifier;
  data_fatura: string;
  valor_centavos: number;
  moeda: string;
  status: string;
};

export type AccountSecuritySessionRecord = {
  id: Identifier;
  dispositivo: string;
  navegador: string;
  ip: string;
  ultimo_acesso: string;
  ativa: boolean;
  atual: boolean;
  revogada_em: string | null;
};

export type AccountSecurityAuditRecord = {
  id: Identifier;
  dispositivo: string;
  localizacao: string;
  data_login: string;
  status: string;
};

export type AccountSecurityRecord = {
  email_pendente: string | null;
  sessoes: AccountSecuritySessionRecord[];
  auditoria_login: AccountSecurityAuditRecord[];
};

export type AccountNotificationsRecord = {
  canais: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  categorias: {
    habitos: boolean;
    refeicoes: boolean;
    treinos: boolean;
    agenda: boolean;
    cobranca: boolean;
    produto: boolean;
  };
  frequencia: string;
};

export type AccountRecord = {
  perfil: AccountProfileRecord;
  plano: AccountPlanRecord;
  cobranca: {
    metodo_pagamento_mascara: string | null;
    faturas: AccountInvoiceRecord[];
  };
  seguranca: AccountSecurityRecord;
  notificacoes: AccountNotificationsRecord;
};

export type AdminInvoiceRecord = {
  id: Identifier;
  data_fatura: string;
  valor_centavos: number;
  moeda: string;
  status: string;
};

export type AdminSessionRecord = {
  id: Identifier;
  dispositivo: string;
  navegador: string;
  ip: string;
  ultimo_acesso: string;
  revogada_em: string | null;
  motivo_revogacao?: string;
};

export type AdminLoginAuditRecord = {
  id: Identifier;
  dispositivo: string;
  navegador?: string;
  ip: string;
  localizacao: string;
  status: string;
  data_login: string;
};

export type AdminUserRecord = {
  id: string;
  nome: string;
  email: string;
  role: string;
  status_conta: string;
  status_conta_motivo: string;
  bloqueada_em: string | null;
  soft_deleted_em: string | null;
  purge_agendado_em: string | null;
  restaurada_em: string | null;
  criado_em: string;
  plano: {
    nivel: string;
    status: string;
    ciclo: string;
  };
  total_pago_centavos: number;
  metodo_pagamento: string | null;
  faturas: AdminInvoiceRecord[];
  sessoes: AdminSessionRecord[];
  auditoria_login: AdminLoginAuditRecord[];
};

export type AdminAuditRecord = {
  id: string;
  acao: string;
  status: string;
  ip: string;
  user_agent: string;
  criado_em: string;
  admin: {
    id: string;
    nome: string;
    email: string;
  };
  alvo: {
    id: string;
    nome: string;
    email: string;
  } | null;
  detalhes: AdminAuditDetailsDto & {
    correlation_id: string;
    step_up?: {
      token?: string;
    };
    ttl_minutos?: number;
    email?: string;
    email_alvo?: string;
    confirmacao?: string;
    retencao_dias?: number;
    purge_agendado_em?: string | null;
    papel_anterior?: string;
    papel_atual?: string;
    antes?: {
      nivel: string;
      status: string;
      ciclo: string;
    };
    depois?: {
      nivel: string;
      status: string;
      ciclo: string;
    };
    fatura_id?: Identifier;
    de?: string;
    ate?: string;
    modulo?: string;
    detalhamento?: Record<string, number>;
  };
};

export type MockDb = {
  habitos: HabitRecord[];
  refeicoes: MealRecord[];
  treinos: WorkoutRecord[];
  agenda: AgendaRecord[];
  hidratacao: HydrationRecord;
  notificacoes: NotificationRecord[];
  conta: AccountRecord;
  admin_usuarios: AdminUserRecord[];
  admin_auditoria: AdminAuditRecord[];
};

let adminStepUpState: AdminStepUpState = { token: "", expiresAt: 0 };

export function getAdminStepUpState() {
  return adminStepUpState;
}

export function setAdminStepUpState(nextState?: Partial<AdminStepUpState> | null) {
  adminStepUpState = {
    token: String(nextState?.token || ""),
    expiresAt: Number(nextState?.expiresAt || 0),
  };
}

export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${idCounter}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

function todayDateString(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const mockDb: MockDb = {
  habitos: [
    { id: "hab_1", titulo: "Caminhada matinal", horario: "07:30", ativo: true },
    { id: "hab_2", titulo: "Alongamento", horario: "18:00", ativo: true },
  ],
  refeicoes: [
    {
      id: "meal_1",
      titulo: "Cafe da manha",
      tipo_refeicao: "Cafe da manha",
      calorias: 420,
      data_hora: `${todayDateString()}T08:00`,
      descricao: "Ovos, fruta e aveia",
      observacao: "",
    },
  ],
  treinos: [
    {
      id: "workout_1",
      tipo: "Treino funcional",
      grupo_muscular: "Corpo inteiro",
      duracao_min: 45,
      data_hora: `${todayDateString()}T19:00`,
      observacao: "Intensidade moderada",
    },
  ],
  agenda: [
    {
      id: "agenda_1",
      titulo: "Treino da noite",
      descricao: "Sessao de forca",
      data_evento: todayDateString(),
      hora_evento: "19:00",
    },
  ],
  hidratacao: {
    meta_diaria_ml: 2400,
    consumido_ml: 900,
    data: todayDateString(),
  },
  notificacoes: [
    {
      id: "notif_1",
      titulo: "Bem-vindo ao modo local",
      mensagem: "Os dados do dashboard estao sendo simulados localmente.",
      tipo: "sistema.info",
      categoria: "produto",
      lida: false,
      data_envio: nowIso(),
    },
  ],
  conta: {
    perfil: {
      nome: DEV_ROOT_USER_NAME,
      email: DEV_ROOT_USER_EMAIL,
      telefone: "(61) 99999-0000",
      idioma: "pt-BR",
      fuso_horario: "America/Sao_Paulo",
    },
    plano: {
      nivel: "pro",
      ciclo: "monthly",
      status: "active",
      fim_teste: null,
      quota_json: {
        habitos: 100,
        refeicoes: 100,
        treinos: 100,
        agenda: 100,
      },
      uso: {
        habitos: 2,
        refeicoes: 1,
        treinos: 1,
        agenda: 1,
      },
    },
    cobranca: {
      metodo_pagamento_mascara: "Visa **** 4242",
      faturas: [
        {
          id: "inv_1",
          data_fatura: todayDateString(),
          valor_centavos: 3990,
          moeda: "BRL",
          status: "Pago",
        },
      ],
    },
    seguranca: {
      email_pendente: null,
      sessoes: [
        {
          id: "sess_1",
          dispositivo: "Chrome - Windows",
          navegador: "Chrome 136",
          ip: "127.0.0.1",
          ultimo_acesso: nowIso(),
          ativa: true,
          atual: true,
          revogada_em: null,
        },
      ],
      auditoria_login: [
        {
          id: "audit_1",
          dispositivo: "Chrome - Windows",
          localizacao: "Ambiente local",
          data_login: nowIso(),
          status: "sucesso",
        },
      ],
    },
    notificacoes: {
      canais: {
        push: true,
        email: true,
        sms: false,
      },
      categorias: {
        habitos: true,
        refeicoes: true,
        treinos: true,
        agenda: true,
        cobranca: true,
        produto: true,
      },
      frequencia: "instant",
    },
  },
  admin_usuarios: [
    {
      id: DEV_ROOT_USER_ID,
      nome: DEV_ROOT_USER_NAME,
      email: DEV_ROOT_USER_EMAIL,
      role: "admin",
      status_conta: "active",
      status_conta_motivo: "",
      bloqueada_em: null,
      soft_deleted_em: null,
      purge_agendado_em: null,
      restaurada_em: null,
      criado_em: nowIso(),
      plano: { nivel: "pro", status: "active", ciclo: "monthly" },
      total_pago_centavos: 3990,
      metodo_pagamento: "Visa **** 4242",
      faturas: [
        {
          id: 1,
          data_fatura: todayDateString(),
          valor_centavos: 3990,
          moeda: "BRL",
          status: "paid",
        },
      ],
      sessoes: [
        {
          id: 1,
          dispositivo: "Chrome",
          navegador: "Chrome",
          ip: "127.0.0.1",
          ultimo_acesso: nowIso(),
          revogada_em: null,
        },
      ],
      auditoria_login: [
        {
          id: "login_1",
          dispositivo: "Chrome",
          navegador: "Chrome",
          ip: "127.0.0.1",
          localizacao: "Ambiente local",
          status: "OK",
          data_login: nowIso(),
        },
      ],
    },
    {
      id: "user_2",
      nome: "Cliente Teste",
      email: "cliente@test.local",
      role: "user",
      status_conta: "active",
      status_conta_motivo: "",
      bloqueada_em: null,
      soft_deleted_em: null,
      purge_agendado_em: null,
      restaurada_em: null,
      criado_em: nowIso(),
      plano: { nivel: "free", status: "active", ciclo: "monthly" },
      total_pago_centavos: 0,
      metodo_pagamento: null,
      faturas: [],
      sessoes: [
        {
          id: 2,
          dispositivo: "Safari",
          navegador: "Safari",
          ip: "127.0.0.2",
          ultimo_acesso: nowIso(),
          revogada_em: null,
        },
      ],
      auditoria_login: [
        {
          id: "login_2",
          dispositivo: "Safari",
          navegador: "Safari",
          ip: "127.0.0.2",
          localizacao: "Ambiente local",
          status: "OK",
          data_login: nowIso(),
        },
      ],
    },
  ],
  admin_auditoria: [],
};

export function clone<T>(value: T): T {
  return structuredClone(value);
}

export function parseResource(resource: string) {
  const parsed = new URL(String(resource || ""), "http://localhost");
  return {
    path: parsed.pathname,
    query: parsed.searchParams,
  };
}

export function findById<T extends { id: Identifier }>(
  list: T[],
  id: Identifier
): T | undefined {
  return list.find((item) => String(item.id) === String(id));
}

export function removeById<T extends { id: Identifier }>(
  list: T[],
  id: Identifier
): boolean {
  const index = list.findIndex((item) => String(item.id) === String(id));
  if (index < 0) return false;
  list.splice(index, 1);
  return true;
}

export function ensureEntityFound<T>(
  entity: T | null | undefined,
  name: string
): asserts entity is T {
  if (!entity) {
    throw new ApiError(`${name} nao encontrado.`, 404, "NOT_FOUND");
  }
}

export function addNotification({
  title,
  message,
  categoria = "produto",
  tipo = "sistema.info",
}: {
  title: string;
  message: string;
  categoria?: string;
  tipo?: string;
}) {
  mockDb.notificacoes.unshift({
    id: nextId("notif"),
    titulo: title,
    mensagem: message,
    tipo,
    categoria,
    lida: false,
    data_envio: nowIso(),
  });
}

export function findAdminUserById(id: Identifier) {
  return mockDb.admin_usuarios.find((item) => String(item.id) === String(id));
}

export function findAdminUserByEmail(email: string) {
  const normalized = String(email || "").trim().toLowerCase();
  return mockDb.admin_usuarios.find(
    (item) => String(item.email || "").trim().toLowerCase() === normalized
  );
}

export function countActiveAdmins(exceptUserId: Identifier | null = null) {
  return mockDb.admin_usuarios.filter((item) => {
    if (exceptUserId != null && String(item.id) === String(exceptUserId)) return false;
    return (
      String(item.role || "").toLowerCase() === "admin" &&
      String(item.status_conta || "").toLowerCase() === "active"
    );
  }).length;
}

export function isSoftDeleted(user: AdminUserRecord | null | undefined) {
  return String(user?.status_conta || "").toLowerCase() === "soft_deleted";
}

export function requireStepUp(options: DevBypassOptions = {}) {
  const token = String(
    options.headers?.["X-Admin-Step-Up"] || options.headers?.["x-admin-step-up"] || ""
  ).trim();
  if (!token) {
    throw new ApiError("Confirmacao de senha administrativa obrigatoria.", 403, "STEP_UP_OBRIGATORIO");
  }

  const current = getAdminStepUpState();
  if (!current.token || token !== current.token) {
    throw new ApiError("Token de confirmacao administrativa invalido.", 403, "STEP_UP_INVALIDO");
  }
  if (Date.now() >= Number(current.expiresAt || 0)) {
    setAdminStepUpState({ token: "", expiresAt: 0 });
    throw new ApiError("Token de confirmacao administrativa expirado.", 403, "STEP_UP_EXPIRADO");
  }
}

export function pushAdminAudit({
  action,
  status = "SUCESSO",
  targetUser = null,
  details = {},
}: {
  action: string;
  status?: string;
  targetUser?: AdminUserRecord | null;
  details?: Omit<AdminAuditRecord["detalhes"], "correlation_id"> & {
    correlation_id?: string;
  };
}) {
  const correlationIdRaw = details.correlation_id;
  const correlationId =
    typeof correlationIdRaw === "string" && correlationIdRaw.trim()
      ? correlationIdRaw
      : `mock-${nextId("corr")}`;

  mockDb.admin_auditoria.unshift({
    id: nextId("adm_audit"),
    acao: action,
    status,
    ip: "127.0.0.1",
    user_agent: "dev-bypass-mock",
    criado_em: nowIso(),
    admin: {
      id: DEV_ROOT_USER_ID,
      nome: DEV_ROOT_USER_NAME,
      email: DEV_ROOT_USER_EMAIL,
    },
    alvo: targetUser
      ? { id: targetUser.id, nome: targetUser.nome, email: targetUser.email }
      : null,
    detalhes: {
      correlation_id: correlationId,
      ...details,
    },
  });
}

export function syncPrimaryAdminFromProfile() {
  const root = findAdminUserById(DEV_ROOT_USER_ID);
  if (!root) return;
  root.nome = mockDb.conta.perfil.nome;
  root.email = mockDb.conta.perfil.email;
}
