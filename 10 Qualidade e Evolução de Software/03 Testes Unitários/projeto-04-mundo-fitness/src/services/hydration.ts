import type {
  ProgressoHidratacaoEntrada,
  ResumoHidratacao,
  StatusHidratacao
} from "../types/domain";

function determinarStatus(metaDiariaMl: number, consumidoMl: number): StatusHidratacao {
  if (consumidoMl < metaDiariaMl) {
    return "abaixo-da-meta";
  }

  if (consumidoMl === metaDiariaMl) {
    return "meta-atingida";
  }

  return "acima-da-meta";
}

export function calcularProgressoHidratacao(
  entrada: ProgressoHidratacaoEntrada
): ResumoHidratacao {
  if (!Number.isFinite(entrada.metaDiariaMl) || entrada.metaDiariaMl <= 0) {
    throw new Error("A meta diaria deve ser maior que zero.");
  }

  if (!Number.isFinite(entrada.consumidoMl) || entrada.consumidoMl < 0) {
    throw new Error("O consumo de agua nao pode ser negativo.");
  }

  const percentual = Number(((entrada.consumidoMl / entrada.metaDiariaMl) * 100).toFixed(2));
  const restanteMl = Math.max(entrada.metaDiariaMl - entrada.consumidoMl, 0);

  return {
    metaDiariaMl: entrada.metaDiariaMl,
    consumidoMl: entrada.consumidoMl,
    restanteMl,
    percentual,
    status: determinarStatus(entrada.metaDiariaMl, entrada.consumidoMl)
  };
}
