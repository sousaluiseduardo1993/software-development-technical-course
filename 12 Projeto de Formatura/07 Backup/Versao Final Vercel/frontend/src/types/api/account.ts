import type { Identifier } from "@/types/api/common";
import type {
  AccountProfileInput as GeneratedAccountProfileInput,
  AccountSession as GeneratedAccountSession,
  AccountSessionsData as GeneratedAccountSessionsData,
} from "@/types/generated";

export type AccountPlanMetricsDto = {
  habitos?: number;
  refeicoes?: number;
  treinos?: number;
  agenda?: number;
  cobranca?: number;
  produto?: number;
  habits?: number;
  meals?: number;
  workouts?: number;
  billing?: number;
  product?: number;
};

export type AccountProfileDto = {
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  phone?: string;
  idioma?: string;
  lang?: string;
  fuso_horario?: string;
  timezone?: string;
  tz?: string;
};

export type AccountPlanDto = {
  nivel?: string;
  tier?: string;
  ciclo?: string;
  cycle?: string;
  status?: string;
  fim_teste?: string | null;
  trialEndsAt?: string | null;
  quota_json?: AccountPlanMetricsDto;
  quota?: AccountPlanMetricsDto;
  uso?: AccountPlanMetricsDto;
  usage?: AccountPlanMetricsDto;
};

export type AccountInvoiceDto = {
  id?: Identifier;
  _id?: Identifier;
  data_fatura?: string;
  date?: string;
  valor?: string;
  amount?: string;
  valor_centavos?: number;
  amountCents?: number;
  moeda?: string;
  currency?: string;
  status?: string;
};

export type AccountPaymentMethodDto = {
  mascara?: string;
  mask?: string;
};

export type AccountBillingDto = {
  metodo_pagamento?: AccountPaymentMethodDto;
  metodo_pagamento_mascara?: string | null;
  paymentMethod?: AccountPaymentMethodDto | string | null;
  invoices?: AccountInvoiceDto[];
  faturas?: AccountInvoiceDto[];
};

export type AccountSessionDto = GeneratedAccountSession & {
  _id?: Identifier;
  device?: string;
  browser?: string;
  lastActive?: string;
  active?: boolean;
  current?: boolean;
  revokedAt?: string | null;
};

export type AccountLoginAuditDto = {
  id?: Identifier;
  _id?: Identifier;
  dispositivo?: string;
  device?: string;
  localizacao?: string;
  location?: string;
  data_login?: string;
  date?: string;
  data?: string;
  status?: string;
};

export type AccountSecurityDto = {
  email_pendente?: string | null;
  pendingEmail?: string | null;
  sessoes?: AccountSessionDto[];
  sessions?: AccountSessionDto[];
  auditoria_login?: AccountLoginAuditDto[];
  loginAudit?: AccountLoginAuditDto[];
};

export type AccountNotificationChannelsDto = {
  push?: boolean;
  email?: boolean;
  sms?: boolean;
};

export type AccountNotificationCategoriesDto = {
  habitos?: boolean;
  habits?: boolean;
  refeicoes?: boolean;
  meals?: boolean;
  treinos?: boolean;
  workouts?: boolean;
  agenda?: boolean;
  cobranca?: boolean;
  billing?: boolean;
  produto?: boolean;
  product?: boolean;
};

export type AccountNotificationsDto = {
  canais?: AccountNotificationChannelsDto;
  channels?: AccountNotificationChannelsDto;
  categorias?: AccountNotificationCategoriesDto;
  categories?: AccountNotificationCategoriesDto;
  frequencia?: string;
  frequency?: string;
};

export type AccountDto = {
  perfil?: AccountProfileDto;
  profile?: AccountProfileDto;
  plano?: AccountPlanDto;
  plan?: AccountPlanDto;
  cobranca?: AccountBillingDto;
  billing?: AccountBillingDto;
  seguranca?: AccountSecurityDto;
  security?: AccountSecurityDto;
  notificacoes?: AccountNotificationsDto;
  notifications?: AccountNotificationsDto;
};

export type AccountProfileInputDto = {
  name?: string;
  nome?: string;
  email?: string;
  phone?: string;
  telefone?: string;
  lang?: string;
  idioma?: string;
  timezone?: string;
  tz?: string;
  fuso_horario?: string;
};

export type AccountPasswordInputDto = {
  current?: string;
  next?: string;
};

export type AccountProfilePayloadDto = GeneratedAccountProfileInput;

export type AccountNotificationPrefsInputDto = {
  channels?: {
    push?: boolean;
    email?: boolean;
    sms?: boolean;
  };
  categories?: {
    habits?: boolean;
    meals?: boolean;
    workouts?: boolean;
    agenda?: boolean;
    billing?: boolean;
    product?: boolean;
  };
  frequency?: string;
  canais?: AccountNotificationChannelsDto;
  categorias?: AccountNotificationCategoriesDto;
  frequencia?: string;
};

export type AccountNotificationPrefsPayloadDto = {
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

export type AccountEmailUpdateResponseDto = {
  email_pendente: string;
  token_local?: string | null;
};

export type AccountActionResponseDto = {
  mensagem?: string;
  revogada?: boolean;
  revogadas?: number;
  removidos?: number;
  removidas?: number;
  excluida?: boolean;
};

export type AccountSessionsResponseDto = Omit<GeneratedAccountSessionsData, "sessoes"> & {
  sessoes: AccountSessionDto[];
};

export type AccountPlanMutationResponseDto = {
  nivel: string;
  status: string;
};
