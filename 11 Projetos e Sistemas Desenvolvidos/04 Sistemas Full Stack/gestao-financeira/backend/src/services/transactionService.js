import { findCategoryByIdAndUserId } from "../repositories/categoryRepository.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactionsByUser,
  updateTransaction
} from "../repositories/transactionRepository.js";
import { resolveDateRange } from "../utils/dateRange.js";
import { createHttpError } from "../utils/httpError.js";
import {
  assertIsoDate,
  parseOptionalLimit,
  parseOptionalPositiveInteger,
  parsePositiveInteger,
  parseRequiredText
} from "../utils/validators.js";

const VALID_TYPES = ["receita", "despesa"];

async function ensureCategoryCompatibility({ usuarioId, categoriaId, tipo }) {
  const category = await findCategoryByIdAndUserId(categoriaId, usuarioId);

  if (!category) {
    throw createHttpError(404, "Categoria nao encontrada.", "CATEGORY_NOT_FOUND");
  }

  if (category.tipo !== tipo) {
    throw createHttpError(
      400,
      "Categoria e tipo de lancamento sao incompativeis.",
      "CATEGORY_TYPE_MISMATCH"
    );
  }
}

function validateTransactionPayload(payload) {
  const descricao = parseRequiredText(payload.descricao, "Descricao");
  const valor = Number(payload.valor);
  const tipo = String(payload.tipo ?? "").trim();
  const dataLancamento = String(payload.data_lancamento ?? "").trim();
  const categoriaId = parsePositiveInteger(payload.categoria_id, "categoria_id");

  if (!VALID_TYPES.includes(tipo)) {
    throw createHttpError(400, "Tipo deve ser receita ou despesa.", "INVALID_TRANSACTION_TYPE");
  }

  if (!Number.isFinite(valor) || valor <= 0) {
    throw createHttpError(400, "Valor deve ser numerico e maior que zero.", "INVALID_VALUE");
  }

  assertIsoDate(dataLancamento, "data_lancamento");

  return {
    descricao,
    valor: Number(valor.toFixed(2)),
    tipo,
    dataLancamento,
    categoriaId
  };
}

export async function listUserTransactions(usuarioId, queryParams) {
  const tipo = queryParams.tipo === undefined || queryParams.tipo === "" ? null : String(queryParams.tipo).trim();
  const categoriaId = parseOptionalPositiveInteger(queryParams.categoriaId, "categoriaId");
  const limit = parseOptionalLimit(queryParams.limit);

  if (tipo && !VALID_TYPES.includes(tipo)) {
    throw createHttpError(400, "tipo deve ser receita ou despesa.", "INVALID_TRANSACTION_TYPE");
  }

  const { startDate, endDate } = resolveDateRange({
    startDate: queryParams.startDate,
    endDate: queryParams.endDate
  });

  const items = await listTransactionsByUser({
    usuarioId,
    startDate,
    endDate,
    categoriaId,
    tipo,
    limit
  });

  return {
    period: { startDate, endDate },
    total: items.length,
    items
  };
}

export async function createUserTransaction(usuarioId, payload) {
  const data = validateTransactionPayload(payload);

  await ensureCategoryCompatibility({
    usuarioId,
    categoriaId: data.categoriaId,
    tipo: data.tipo
  });

  return createTransaction({
    descricao: data.descricao,
    valor: data.valor,
    tipo: data.tipo,
    dataLancamento: data.dataLancamento,
    usuarioId,
    categoriaId: data.categoriaId
  });
}

export async function updateUserTransaction(usuarioId, transactionId, payload) {
  const id = parsePositiveInteger(transactionId, "ID do lancamento");
  const data = validateTransactionPayload(payload);

  await ensureCategoryCompatibility({
    usuarioId,
    categoriaId: data.categoriaId,
    tipo: data.tipo
  });

  const updated = await updateTransaction({
    id,
    descricao: data.descricao,
    valor: data.valor,
    tipo: data.tipo,
    dataLancamento: data.dataLancamento,
    usuarioId,
    categoriaId: data.categoriaId
  });

  if (!updated) {
    throw createHttpError(404, "Lancamento nao encontrado.", "TRANSACTION_NOT_FOUND");
  }

  return updated;
}

export async function deleteUserTransaction(usuarioId, transactionId) {
  const id = parsePositiveInteger(transactionId, "ID do lancamento");
  const deleted = await deleteTransaction({ id, usuarioId });

  if (!deleted) {
    throw createHttpError(404, "Lancamento nao encontrado.", "TRANSACTION_NOT_FOUND");
  }
}
