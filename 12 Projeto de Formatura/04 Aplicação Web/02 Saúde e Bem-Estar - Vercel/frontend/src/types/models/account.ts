import type { Identifier } from "@/types/global";

export type AccountPlanMetricsModel = {
  habits: number;
  meals: number;
  workouts: number;
  agenda: number;
  billing: number;
  product: number;
};

export type AccountPlanModel = {
  tier: string;
  cycle: string;
  status: string;
  trialEndsAt: string | null;
  quota: AccountPlanMetricsModel;
  usage: AccountPlanMetricsModel;
  raw: unknown;
};

export type AccountInvoiceModel = {
  id: Identifier;
  date: string;
  amount: string;
  amountCents: number;
  currency: string;
  status: string;
  raw: unknown;
};

export type AccountPaymentMethodModel = {
  mask: string;
  mascara: string;
};

export type AccountBillingModel = {
  paymentMethod: AccountPaymentMethodModel | null;
  invoices: AccountInvoiceModel[];
  raw: unknown;
};

export type AccountSessionModel = {
  id: Identifier;
  device: string;
  browser: string;
  ip: string;
  lastActive: string;
  active: boolean;
  current: boolean;
  revokedAt: string | null;
  raw: unknown;
};

export type AccountLoginAuditModel = {
  id: Identifier;
  device: string;
  location: string;
  date: string;
  status: string;
  raw: unknown;
};

export type AccountSecurityModel = {
  pendingEmail: string | null;
  sessions: AccountSessionModel[];
  loginAudit: AccountLoginAuditModel[];
};

export type AccountNotificationChannelsModel = {
  push: boolean;
  email: boolean;
  sms: boolean;
};

export type AccountNotificationCategoriesModel = {
  habits: boolean;
  meals: boolean;
  workouts: boolean;
  agenda: boolean;
  billing: boolean;
  product: boolean;
};

export type AccountNotificationsModel = {
  channels: AccountNotificationChannelsModel;
  categories: AccountNotificationCategoriesModel;
  frequency: string;
};

export type AccountProfileModel = {
  name: string;
  email: string;
  phone: string;
  lang: string;
  timezone: string;
};

export type AccountModel = {
  profile: AccountProfileModel;
  plan: AccountPlanModel;
  billing: AccountBillingModel;
  security: AccountSecurityModel;
  notifications: AccountNotificationsModel;
  raw: unknown;
};
