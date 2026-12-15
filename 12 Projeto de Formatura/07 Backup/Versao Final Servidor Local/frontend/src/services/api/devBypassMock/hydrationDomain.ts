import { ApiError } from "@/services/api/adapters/httpAdapter";
import { addNotification, clone, mockDb } from "@/services/api/devBypassMock/context";

type HydrationDomainPayload = {
  quantidade_ml?: number;
  meta_diaria_ml?: number;
};

function asPayload(value: unknown): HydrationDomainPayload {
  return typeof value === "object" && value !== null ? (value as HydrationDomainPayload) : {};
}

export function handleHydration(path: string, method: string, body: unknown) {
  const payload = asPayload(body);

  if (path === "/hidratacao" && method === "GET") {
    return clone(mockDb.hidratacao);
  }

  if (path === "/hidratacao" && method === "POST") {
    const amount = Number(payload.quantidade_ml || 0);
    if (!Number.isFinite(amount) || amount === 0) {
      throw new ApiError("Quantidade invalida.", 400, "VALIDATION_ERROR");
    }
    mockDb.hidratacao.consumido_ml = Math.max(0, mockDb.hidratacao.consumido_ml + amount);
    addNotification({
      title: "Hidratacao atualizada",
      message: `Consumo ajustado em ${amount} ml.`,
      categoria: "habitos",
      tipo: "hidratacao.atualizacao",
    });
    return clone(mockDb.hidratacao);
  }

  if (path === "/hidratacao/meta" && method === "PUT") {
    const goal = Number(payload.meta_diaria_ml || 0);
    if (!Number.isFinite(goal) || goal < 500) {
      throw new ApiError("Meta diaria invalida.", 400, "VALIDATION_ERROR");
    }
    mockDb.hidratacao.meta_diaria_ml = Math.round(goal);
    addNotification({
      title: "Meta de hidratacao",
      message: `Nova meta diaria: ${mockDb.hidratacao.meta_diaria_ml} ml.`,
      categoria: "habitos",
      tipo: "hidratacao.meta",
    });
    return clone(mockDb.hidratacao);
  }

  return null;
}
