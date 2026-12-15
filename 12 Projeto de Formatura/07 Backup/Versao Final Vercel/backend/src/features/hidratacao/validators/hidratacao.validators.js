import { AppError } from "#shared/errors/app-error.js";

export function validarQuantidadeAgua(payload = {}) {
  const quantidade = Number(payload.quantidade_ml || 0);
  if (!Number.isFinite(quantidade) || quantidade === 0 || Math.abs(quantidade) > 2147483647) {
    throw new AppError("Quantidade de agua invalida.", 400, "VALIDACAO_DADOS");
  }
  return quantidade > 0 ? Math.max(1, quantidade) : Math.min(-1, quantidade);
}

export function validarMetaAgua(payload = {}) {
  const meta = Number(payload.meta_diaria_ml || 0);
  if (!Number.isFinite(meta) || meta < 500 || meta > 2147483647) {
    throw new AppError("Meta diaria invalida.", 400, "VALIDACAO_DADOS");
  }
  return meta;
}

