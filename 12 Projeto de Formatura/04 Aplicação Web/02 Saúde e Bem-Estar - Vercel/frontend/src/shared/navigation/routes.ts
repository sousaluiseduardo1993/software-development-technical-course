export const ROUTES = {
  landing: "/",
  login: "/login",
  register: "/cadastro",
  confirmEmail: "/confirmar-email",
  resetPassword: "/reset-password",
  appRoot: "/app",
  appHome: "/app/inicio",
  habits: "/app/habitos",
  meals: "/app/refeicoes",
  workouts: "/app/treinos",
  hydration: "/app/hidratacao",
  agenda: "/app/agenda",
  notifications: "/app/notificacoes",
  export: "/app/exportar",
  account: "/app/conta",
  appAdmin: "/app/admin",
};

export const DASHBOARD_NAV_ITEMS = [
  { label: "Início", to: ROUTES.appHome },
  { label: "Hábitos", to: ROUTES.habits },
  { label: "Refeições", to: ROUTES.meals },
  { label: "Treinos", to: ROUTES.workouts },
  { label: "Hidratação", to: ROUTES.hydration },
  { label: "Agenda", to: ROUTES.agenda },
  { label: "Notificações", to: ROUTES.notifications },
  { label: "Exportar", to: ROUTES.export },
  { label: "Conta", to: ROUTES.account },
  { label: "Admin", to: ROUTES.appAdmin, requiresAdmin: true },
];

