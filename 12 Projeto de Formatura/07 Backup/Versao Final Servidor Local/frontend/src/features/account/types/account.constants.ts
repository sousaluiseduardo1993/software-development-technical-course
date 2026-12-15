export type AccountSection = {
  id: string;
  label: string;
  shortLabel: string;
  index: string;
};

export type NotificationChannelKey = "push" | "email" | "sms";
export type NotificationCategoryKey =
  | "habits"
  | "meals"
  | "workouts"
  | "agenda"
  | "billing"
  | "product";

export type NotificationField<TKey extends string> = {
  id: string;
  key: TKey;
  label: string;
};

export type AccountProfileForm = {
  name: string;
  email: string;
  phone: string;
  lang: string;
  timezone: string;
};

export type AccountNotificationPrefsForm = {
  channels: Record<NotificationChannelKey, boolean>;
  categories: Record<NotificationCategoryKey, boolean>;
  frequency: string;
};

export const ACCOUNT_SECTIONS = [
  { id: "account-personal", label: "Dados pessoais", shortLabel: "Perfil", index: "01" },
  { id: "account-contact", label: "Contato e acesso", shortLabel: "Contato", index: "02" },
  { id: "account-security", label: "Segurança", shortLabel: "Segurança", index: "03" },
  { id: "account-sessions", label: "Sessões ativas", shortLabel: "Sessões", index: "04" },
  {
    id: "account-notification-prefs",
    label: "Notificações",
    shortLabel: "Notificações",
    index: "05",
  },
  { id: "account-plan", label: "Plano e cobrança", shortLabel: "Plano", index: "06" },
  {
    id: "account-privacy",
    label: "Privacidade e dados",
    shortLabel: "Privacidade",
    index: "07",
  },
] as const satisfies readonly AccountSection[];

export const CHANNEL_FIELDS: ReadonlyArray<NotificationField<NotificationChannelKey>> = [
  { id: "notifChannelPush", key: "push", label: "Push" },
  { id: "notifChannelEmail", key: "email", label: "E-mail" },
  { id: "notifChannelSms", key: "sms", label: "SMS" },
];

export const CATEGORY_FIELDS: ReadonlyArray<NotificationField<NotificationCategoryKey>> = [
  { id: "notifCatHabits", key: "habits", label: "Hábitos" },
  { id: "notifCatMeals", key: "meals", label: "Refeições" },
  { id: "notifCatWorkouts", key: "workouts", label: "Treinos" },
  { id: "notifCatAgenda", key: "agenda", label: "Agenda" },
  { id: "notifCatBilling", key: "billing", label: "Cobrança" },
  { id: "notifCatProduct", key: "product", label: "Produto" },
];

export const EMPTY_PROFILE: AccountProfileForm = {
  name: "",
  email: "",
  phone: "",
  lang: "pt-BR",
  timezone: "America/Sao_Paulo",
};

export const EMPTY_PREFS: AccountNotificationPrefsForm = {
  channels: { push: true, email: true, sms: false },
  categories: {
    habits: true,
    meals: true,
    workouts: true,
    agenda: true,
    billing: true,
    product: true,
  },
  frequency: "instant",
};
