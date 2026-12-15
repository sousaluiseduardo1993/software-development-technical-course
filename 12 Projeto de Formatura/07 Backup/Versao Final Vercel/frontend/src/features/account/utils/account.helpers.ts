import type { AccountPlanModel } from "@/types/models";

export const isValidEmail = (value: string): boolean =>
  /^\S+@\S+\.\S+$/.test(String(value || "").trim());

export function mapPlanLabel(plan: AccountPlanModel | null | undefined): string {
  const tier = String(plan?.tier || "free").toLowerCase();
  if (tier === "pro") return "Plano Pro";
  if (tier === "trial") return "Plano Trial";
  return "Plano Free";
}

export function mapPlanStatus(plan: AccountPlanModel | null | undefined): string {
  const status = String(plan?.status || "active").toLowerCase();
  if (status === "past_due") return "Status: fatura em aberto";
  if (status === "canceled") return "Status: plano cancelado";
  return "Status: Em dia";
}
