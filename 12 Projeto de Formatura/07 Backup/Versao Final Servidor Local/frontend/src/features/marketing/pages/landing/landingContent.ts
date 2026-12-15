import {
  cardAgua01,
  cardAlimentacao01,
  cardAlimentacao02,
  cardExercicio01,
  cardExercicio02,
} from "@/assets/images";

export type LandingIconKey =
  | "agenda"
  | "habits"
  | "hydration"
  | "integrated"
  | "meals"
  | "progress"
  | "workouts";

export type LandingFeatureId = "alimentacao" | "exercicio" | "hidrata";

export type LandingImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type LandingFeature = {
  id: LandingFeatureId;
  eyebrow: string;
  title: string;
  description: string;
  benefits: readonly string[];
  images: readonly [LandingImage, ...LandingImage[]];
  reverse?: boolean;
};

export type LandingValueItem = {
  id: string;
  icon: LandingIconKey;
  value: string;
  title: string;
  description: string;
};

export type LandingRoutineItem = {
  id: string;
  icon: LandingIconKey;
  title: string;
  description: string;
};

export type LandingPlan = {
  id: "free" | "premium";
  title: string;
  badge: string;
  description: string;
  bullets: readonly string[];
  supportingText: string;
  cta: string;
  highlight: boolean;
};

export const landingHeroIndicators = [
  "Hábitos diários",
  "Treinos personalizados",
  "Refeições organizadas",
  "Hidratação em tempo real",
] as const;

export const landingValueItems: readonly LandingValueItem[] = [
  {
    id: "pillars",
    icon: "habits",
    value: "6 pilares",
    title: "Uma rotina completa",
    description: "Hábitos, treinos, refeições, hidratação, agenda e progresso trabalhando juntos.",
  },
  {
    id: "integrated",
    icon: "integrated",
    value: "1 visão",
    title: "Tudo conectado",
    description: "Menos aplicativos dispersos e mais clareza para cuidar do que realmente importa.",
  },
  {
    id: "progress",
    icon: "progress",
    value: "Todo dia",
    title: "Progresso visível",
    description: "Indicadores simples ajudam você a manter consistência sem complicar sua rotina.",
  },
] as const;

export const landingFeatures: readonly LandingFeature[] = [
  {
    id: "alimentacao",
    eyebrow: "Alimentação inteligente",
    title: "Alimentação funcional",
    description:
      "Planeje refeições com equilíbrio, acompanhe calorias e mantenha consistência sem complicar sua rotina.",
    benefits: [
      "Metas nutricionais diárias",
      "Refeições organizadas",
      "Calorias e hidratação no mesmo fluxo",
    ],
    images: [
      {
        src: cardAlimentacao02,
        alt: "Refeição equilibrada ao lado do painel nutricional da plataforma Saúde e Bem-Estar",
        width: 1672,
        height: 941,
      },
      {
        src: cardAlimentacao01,
        alt: "Plano nutricional da plataforma Saúde e Bem-Estar em um tablet ao lado de uma refeição equilibrada",
        width: 1254,
        height: 1254,
      },
    ],
  },
  {
    id: "exercicio",
    eyebrow: "Movimento com propósito",
    title: "Exercícios personalizados",
    description:
      "Monte treinos por objetivo, acompanhe evolução semanal e mantenha regularidade com mais clareza.",
    benefits: ["Treinos por objetivo", "Evolução visual", "Consistência semanal"],
    images: [
      {
        src: cardExercicio01,
        alt: "Pessoa acompanhando orientações de treino em um painel da plataforma Saúde e Bem-Estar",
        width: 1672,
        height: 941,
      },
      {
        src: cardExercicio02,
        alt: "Painel de análise corporal e recuperação para treino na plataforma Saúde e Bem-Estar",
        width: 1672,
        height: 941,
      },
    ],
    reverse: true,
  },
  {
    id: "hidrata",
    eyebrow: "Performance equilibrada",
    title: "Hidratação inteligente",
    description:
      "Defina metas de água, acompanhe seu progresso no dia e mantenha sua performance em equilíbrio.",
    benefits: [
      "Meta diária personalizada",
      "Acompanhamento em tempo real",
      "Histórico simples de consumo",
    ],
    images: [
      {
        src: cardAgua01,
        alt: "Garrafa de água e tela de acompanhamento de hidratação da plataforma Saúde e Bem-Estar",
        width: 1254,
        height: 1254,
      },
    ],
  },
] as const;

export const landingRoutineItems: readonly LandingRoutineItem[] = [
  {
    id: "habits",
    icon: "habits",
    title: "Hábitos",
    description: "Crie metas simples e acompanhe sua constância ao longo dos dias.",
  },
  {
    id: "workouts",
    icon: "workouts",
    title: "Treinos",
    description: "Organize sessões de acordo com seus objetivos e sua disponibilidade.",
  },
  {
    id: "meals",
    icon: "meals",
    title: "Refeições",
    description: "Planeje o dia e visualize indicadores nutricionais com mais clareza.",
  },
  {
    id: "hydration",
    icon: "hydration",
    title: "Hidratação",
    description: "Defina sua meta e acompanhe o consumo de água em tempo real.",
  },
  {
    id: "agenda",
    icon: "agenda",
    title: "Agenda",
    description: "Centralize compromissos e encaixe o cuidado pessoal na rotina.",
  },
  {
    id: "progress",
    icon: "progress",
    title: "Progresso",
    description: "Enxergue sua evolução de forma simples, visual e consistente.",
  },
] as const;

export const landingPlans: readonly LandingPlan[] = [
  {
    id: "free",
    title: "Plano Gratuito",
    badge: "Essencial",
    description: "Comece pelo essencial e organize sua rotina com mais clareza.",
    bullets: [
      "Teste grátis de 1 mês",
      "Recursos essenciais para hábitos, treinos e refeições",
      "Cancelamento a qualquer momento",
    ],
    supportingText: "Após o período inicial, escolha como deseja continuar.",
    cta: "Começar teste grátis de 1 mês",
    highlight: false,
  },
  {
    id: "premium",
    title: "Plano Premium",
    badge: "Mais completo",
    description: "Tenha a experiência integrada da plataforma Saúde e Bem-Estar em todas as áreas da sua rotina.",
    bullets: [
      "Experiência completa em todas as áreas",
      "Acompanhamento integrado da sua evolução",
      "Cancelamento a qualquer momento",
    ],
    supportingText: "Após o teste, o usuário pode continuar no plano pago.",
    cta: "Começar teste premium de 1 mês",
    highlight: true,
  },
] as const;
