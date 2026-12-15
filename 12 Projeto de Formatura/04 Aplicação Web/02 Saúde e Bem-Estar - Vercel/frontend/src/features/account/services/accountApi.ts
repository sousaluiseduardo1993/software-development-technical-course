import { accountEndpoints } from "@/services/endpoints/dashboard/account";
import type {
  AccountBillingDto,
  AccountDto,
  AccountInvoiceDto,
  AccountLoginAuditDto,
  AccountNotificationCategoriesDto,
  AccountNotificationChannelsDto,
  AccountNotificationPrefsPayloadDto,
  AccountNotificationsDto,
  AccountPlanDto,
  AccountPlanMetricsDto,
  AccountProfileDto,
  AccountProfilePayloadDto,
  AccountSecurityDto,
  AccountSessionDto,
} from "@/types/api";
import type { Identifier } from "@/types/global";
import type { AccountNotificationPrefsInput, AccountPasswordInput, AccountProfileInput } from "@/types/ui";
import type {
  AccountBillingModel,
  AccountInvoiceModel,
  AccountLoginAuditModel,
  AccountModel,
  AccountNotificationCategoriesModel,
  AccountNotificationChannelsModel,
  AccountNotificationsModel,
  AccountPaymentMethodModel,
  AccountPlanMetricsModel,
  AccountPlanModel,
  AccountSecurityModel,
  AccountSessionModel,
} from "@/types/models";
import {
  firstDefined,
  toArray,
  toBoolean,
  toStringValue,
} from "@/lib/transformers/serviceTransformers";

function asAccountDto(value: unknown): AccountDto {
  return typeof value === "object" && value !== null ? (value as AccountDto) : {};
}

function asPlanDto(value: unknown): AccountPlanDto {
  return typeof value === "object" && value !== null ? (value as AccountPlanDto) : {};
}

function asBillingDto(value: unknown): AccountBillingDto {
  return typeof value === "object" && value !== null ? (value as AccountBillingDto) : {};
}

function asSecurityDto(value: unknown): AccountSecurityDto {
  return typeof value === "object" && value !== null ? (value as AccountSecurityDto) : {};
}

function asNotificationsDto(value: unknown): AccountNotificationsDto {
  return typeof value === "object" && value !== null ? (value as AccountNotificationsDto) : {};
}

function asProfileDto(value: unknown): AccountProfileDto {
  return typeof value === "object" && value !== null ? (value as AccountProfileDto) : {};
}

function asMetricsDto(value: unknown): AccountPlanMetricsDto {
  return typeof value === "object" && value !== null ? (value as AccountPlanMetricsDto) : {};
}

function asChannelsDto(value: unknown): AccountNotificationChannelsDto {
  return typeof value === "object" && value !== null ? (value as AccountNotificationChannelsDto) : {};
}

function asCategoriesDto(value: unknown): AccountNotificationCategoriesDto {
  return typeof value === "object" && value !== null ? (value as AccountNotificationCategoriesDto) : {};
}

function toIdentifier(value: unknown, fallback: Identifier = ""): Identifier {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) return value;
  return fallback;
}

function toMetricsModel(metrics: AccountPlanMetricsDto): AccountPlanMetricsModel {
  return {
    habits: Number(firstDefined(metrics.habits, metrics.habitos, 0)) || 0,
    meals: Number(firstDefined(metrics.meals, metrics.refeicoes, 0)) || 0,
    workouts: Number(firstDefined(metrics.workouts, metrics.treinos, 0)) || 0,
    agenda: Number(firstDefined(metrics.agenda, 0)) || 0,
    billing: Number(firstDefined(metrics.billing, metrics.cobranca, 0)) || 0,
    product: Number(firstDefined(metrics.product, metrics.produto, 0)) || 0,
  };
}

function normalizePlan(plan: AccountPlanDto = {}): AccountPlanModel {
  const quota = asMetricsDto(firstDefined(plan.quota, plan.quota_json));
  const usage = asMetricsDto(firstDefined(plan.usage, plan.uso));

  return {
    tier: toStringValue(firstDefined(plan.tier, plan.nivel), "free"),
    cycle: toStringValue(firstDefined(plan.cycle, plan.ciclo), "monthly"),
    status: toStringValue(plan.status, "active"),
    trialEndsAt: toStringValue(firstDefined(plan.trialEndsAt, plan.fim_teste), "") || null,
    quota: toMetricsModel(quota),
    usage: toMetricsModel(usage),
    raw: {
      ...plan,
      quota,
      usage,
    },
  };
}

function formatInvoiceAmount(invoice: AccountInvoiceDto = {}): string {
  const amountText = firstDefined(invoice.amount, invoice.valor);
  if (amountText !== undefined && amountText !== null && String(amountText).trim() !== "") {
    return toStringValue(amountText);
  }

  const centsRaw = firstDefined(invoice.amountCents, invoice.valor_centavos);
  const cents = Number(centsRaw);
  if (!Number.isFinite(cents)) return "";
  const currency = toStringValue(firstDefined(invoice.currency, invoice.moeda), "BRL").toUpperCase();

  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency,
    }).format(cents / 100);
  } catch {
    return `R$ ${(cents / 100).toFixed(2)}`;
  }
}

function normalizeInvoice(invoice: AccountInvoiceDto): AccountInvoiceModel {
  return {
    id: toIdentifier(firstDefined(invoice.id, invoice._id), ""),
    date: toStringValue(firstDefined(invoice.date, invoice.data_fatura)),
    amount: formatInvoiceAmount(invoice),
    amountCents: Number(firstDefined(invoice.amountCents, invoice.valor_centavos, 0)) || 0,
    currency: toStringValue(firstDefined(invoice.currency, invoice.moeda), "BRL"),
    status: toStringValue(invoice.status),
    raw: invoice,
  };
}

function normalizePaymentMethod(
  source: AccountBillingDto["paymentMethod"] | AccountBillingDto["metodo_pagamento"] | string | null | undefined
): AccountPaymentMethodModel | null {
  if (typeof source === "string") {
    const mask = source.trim();
    return mask ? { mask, mascara: mask } : null;
  }

  if (!source || typeof source !== "object") {
    return null;
  }

  const typed = source as AccountPaymentMethodModel;
  const mask = toStringValue(firstDefined(typed.mask, typed.mascara));
  if (!mask) return null;
  return {
    mask,
    mascara: toStringValue(typed.mascara, mask),
  };
}

function normalizeBilling(billing: AccountBillingDto = {}): AccountBillingModel {
  const paymentSource = firstDefined(
    billing.paymentMethod,
    billing.metodo_pagamento,
    billing.metodo_pagamento_mascara
  );
  const invoices = toArray<AccountInvoiceDto>(firstDefined(billing.invoices, billing.faturas, []));

  return {
    paymentMethod: normalizePaymentMethod(paymentSource),
    invoices: invoices.map(normalizeInvoice),
    raw: billing,
  };
}

function normalizeSession(session: AccountSessionDto): AccountSessionModel {
  const revokedAt =
    toStringValue(firstDefined(session.revokedAt, session.revogada_em), "") || null;
  const explicitlyInactive = session.active === false || session.ativa === false;

  return {
    id: toIdentifier(firstDefined(session.id, session._id), ""),
    device: toStringValue(firstDefined(session.device, session.dispositivo)),
    browser: toStringValue(firstDefined(session.browser, session.navegador)),
    ip: toStringValue(session.ip),
    lastActive: toStringValue(firstDefined(session.lastActive, session.ultimo_acesso)),
    active: !explicitlyInactive && !revokedAt,
    current: toBoolean(firstDefined(session.current, session.atual), false),
    revokedAt,
    raw: session,
  };
}

function normalizeLoginAudit(item: AccountLoginAuditDto): AccountLoginAuditModel {
  return {
    id: toIdentifier(firstDefined(item.id, item._id), ""),
    device: toStringValue(firstDefined(item.device, item.dispositivo)),
    location: toStringValue(firstDefined(item.location, item.localizacao)),
    date: toStringValue(firstDefined(item.date, item.data, item.data_login)),
    status: toStringValue(item.status),
    raw: item,
  };
}

function normalizeSecurity(security: AccountSecurityDto = {}): AccountSecurityModel {
  const sessions = toArray<AccountSessionDto>(firstDefined(security.sessions, security.sessoes, []));
  const audit = toArray<AccountLoginAuditDto>(
    firstDefined(security.loginAudit, security.auditoria_login, [])
  );

  return {
    pendingEmail:
      toStringValue(firstDefined(security.pendingEmail, security.email_pendente), "") || null,
    sessions: sessions.map(normalizeSession).filter((session) => session.active),
    loginAudit: audit.map(normalizeLoginAudit),
  };
}

function normalizeChannels(
  channels: AccountNotificationChannelsDto
): AccountNotificationChannelsModel {
  return {
    push: toBoolean(channels.push, true),
    email: toBoolean(channels.email, true),
    sms: toBoolean(channels.sms, false),
  };
}

function normalizeCategories(
  categories: AccountNotificationCategoriesDto
): AccountNotificationCategoriesModel {
  return {
    habits: toBoolean(firstDefined(categories.habits, categories.habitos), true),
    meals: toBoolean(firstDefined(categories.meals, categories.refeicoes), true),
    workouts: toBoolean(firstDefined(categories.workouts, categories.treinos), true),
    agenda: toBoolean(categories.agenda, true),
    billing: toBoolean(firstDefined(categories.billing, categories.cobranca), true),
    product: toBoolean(firstDefined(categories.product, categories.produto), true),
  };
}

function normalizeNotificationPrefs(notifications: AccountNotificationsDto = {}): AccountNotificationsModel {
  const channels = asChannelsDto(firstDefined(notifications.channels, notifications.canais, {}));
  const categories = asCategoriesDto(
    firstDefined(notifications.categories, notifications.categorias, {})
  );

  return {
    channels: normalizeChannels(channels),
    categories: normalizeCategories(categories),
    frequency: toStringValue(firstDefined(notifications.frequency, notifications.frequencia), "instant"),
  };
}

export function normalizeAccount(account: unknown = {}): AccountModel {
  const source = asAccountDto(account);
  const profile = asProfileDto(firstDefined(source.profile, source.perfil, {}));
  const plan = asPlanDto(firstDefined(source.plan, source.plano, {}));
  const billing = asBillingDto(firstDefined(source.billing, source.cobranca, {}));
  const security = asSecurityDto(firstDefined(source.security, source.seguranca, {}));
  const notifications = asNotificationsDto(firstDefined(source.notifications, source.notificacoes, {}));

  return {
    profile: {
      name: toStringValue(firstDefined(profile.name, profile.nome)),
      email: toStringValue(profile.email),
      phone: toStringValue(firstDefined(profile.phone, profile.telefone)),
      lang: toStringValue(firstDefined(profile.lang, profile.idioma), "pt-BR"),
      timezone: toStringValue(
        firstDefined(profile.timezone, profile.tz, profile.fuso_horario),
        "America/Sao_Paulo"
      ),
    },
    plan: normalizePlan(plan),
    billing: normalizeBilling(billing),
    security: normalizeSecurity(security),
    notifications: normalizeNotificationPrefs(notifications),
    raw: source,
  };
}

export function buildAccountProfilePayload(
  input: AccountProfileInput = {}
): AccountProfilePayloadDto {
  const name = toStringValue(input.name);
  const phone = toStringValue(input.phone);
  const lang = toStringValue(input.lang, "pt-BR");
  const timezone = toStringValue(input.timezone, "America/Sao_Paulo");

  return {
    nome: name,
    telefone: phone,
    idioma: lang,
    fuso_horario: timezone,
  };
}

export function buildAccountNotificationPrefsPayload(
  input: AccountNotificationPrefsInput = {}
): AccountNotificationPrefsPayloadDto {
  const channels = asChannelsDto(input.channels);
  const categories = asCategoriesDto(input.categories);

  return {
    canais: {
      push: toBoolean(channels.push, true),
      email: toBoolean(channels.email, true),
      sms: toBoolean(channels.sms, false),
    },
    categorias: {
      habitos: toBoolean(firstDefined(categories.habits, categories.habitos), true),
      refeicoes: toBoolean(firstDefined(categories.meals, categories.refeicoes), true),
      treinos: toBoolean(firstDefined(categories.workouts, categories.treinos), true),
      agenda: toBoolean(categories.agenda, true),
      cobranca: toBoolean(firstDefined(categories.billing, categories.cobranca), true),
      produto: toBoolean(firstDefined(categories.product, categories.produto), true),
    },
    frequencia: toStringValue(input.frequency, "instant"),
  };
}

export const accountApi = {
  async get() {
    return accountEndpoints.get();
  },

  async updateProfile(payload: AccountProfilePayloadDto) {
    return accountEndpoints.updateProfile(payload);
  },

  async updateEmail(email: string) {
    return accountEndpoints.updateEmail(email);
  },

  async updatePassword(payload: AccountPasswordInput) {
    return accountEndpoints.updatePassword(payload);
  },

  async clearLoginHistory() {
    return accountEndpoints.clearLoginHistory();
  },

  async listSessions() {
    return accountEndpoints.listSessions();
  },

  async closeSession(id: Identifier) {
    return accountEndpoints.closeSession(id);
  },

  async closeAllSessions() {
    return accountEndpoints.closeAllSessions();
  },

  async clearInvoiceHistory() {
    return accountEndpoints.clearInvoiceHistory();
  },

  async downloadInvoice(id: Identifier) {
    return accountEndpoints.downloadInvoice(id);
  },

  async updateNotificationPrefs(payload: AccountNotificationPrefsPayloadDto) {
    return accountEndpoints.updateNotificationPrefs(payload);
  },

  async upgrade() {
    return accountEndpoints.upgrade();
  },

  async cancelPlan() {
    return accountEndpoints.cancelPlan();
  },

  async deleteAccount(password: string) {
    return accountEndpoints.deleteAccount(password);
  },

  async exportCsv() {
    return accountEndpoints.exportCsv();
  },

  async exportPdf() {
    return accountEndpoints.exportPdf();
  },
};
