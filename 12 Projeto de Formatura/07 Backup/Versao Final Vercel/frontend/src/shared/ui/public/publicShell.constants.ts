import { ROUTES } from "@/shared/navigation/routes";

export type MarketingSectionId = "inicio" | "alimentacao" | "exercicio" | "hidrata" | "planos";

export type PublicShellVariant = "default" | "landing" | "auth";

export type MarketingLink = {
  label: string;
  sectionId: Exclude<MarketingSectionId, "inicio">;
};

export const MARKETING_LINKS: MarketingLink[] = [
  { label: "Alimentação", sectionId: "alimentacao" },
  { label: "Exercício", sectionId: "exercicio" },
  { label: "Hidratação", sectionId: "hidrata" },
  { label: "Planos", sectionId: "planos" },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
  { label: "YouTube", href: "https://youtube.com" },
];

export const STUDENT_ENTRY_ROUTE = ROUTES.login;

export const LANDING_SECTION_SET = new Set<MarketingSectionId>([
  "inicio",
  ...MARKETING_LINKS.map((item) => item.sectionId),
]);

