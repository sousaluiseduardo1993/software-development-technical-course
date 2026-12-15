import {
  createCategory,
  findCategoryByIdAndUserId,
  deleteCategory,
  listCategoriesByUserId,
  updateCategory
} from "../repositories/categoryRepository.js";
import { countTransactionsByCategory } from "../repositories/transactionRepository.js";
import { createHttpError } from "../utils/httpError.js";
import { parsePositiveInteger, parseRequiredText } from "../utils/validators.js";

const VALID_TYPES = ["receita", "despesa"];

function validateCategoryPayload(payload) {
  const nome = parseRequiredText(payload.nome, "Nome da categoria");
  const tipo = String(payload.tipo ?? "").trim();

  if (!VALID_TYPES.includes(tipo)) {
    throw createHttpError(400, "Tipo deve ser receita ou despesa.", "INVALID_CATEGORY_TYPE");
  }

  return { nome, tipo };
}

export async function listUserCategories(usuarioId) {
  return listCategoriesByUserId(usuarioId);
}

export async function createUserCategory(usuarioId, payload) {
  const { nome, tipo } = validateCategoryPayload(payload);

  try {
    return await createCategory({ nome, tipo, usuarioId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw createHttpError(
        409,
        "Categoria com mesmo nome e tipo ja existe.",
        "CATEGORY_DUPLICATED"
      );
    }
    throw error;
  }
}

export async function updateUserCategory(usuarioId, categoryId, payload) {
  const id = parsePositiveInteger(categoryId, "ID da categoria");
  const { nome, tipo } = validateCategoryPayload(payload);

  try {
    const currentCategory = await findCategoryByIdAndUserId(id, usuarioId);
    if (!currentCategory) {
      throw createHttpError(404, "Categoria nao encontrada.", "CATEGORY_NOT_FOUND");
    }

    const isChangingType = currentCategory.tipo !== tipo;
    if (isChangingType) {
      const linkedTransactions = await countTransactionsByCategory({
        categoriaId: id,
        usuarioId
      });

      if (linkedTransactions > 0) {
        throw createHttpError(
          409,
          "Nao e permitido alterar o tipo de categoria com lancamentos vinculados.",
          "CATEGORY_TYPE_CHANGE_BLOCKED"
        );
      }
    }

    const category = await updateCategory({ id, nome, tipo, usuarioId });

    return category;
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw createHttpError(
        409,
        "Categoria com mesmo nome e tipo ja existe.",
        "CATEGORY_DUPLICATED"
      );
    }
    throw error;
  }
}

export async function deleteUserCategory(usuarioId, categoryId) {
  const id = parsePositiveInteger(categoryId, "ID da categoria");

  try {
    const linkedTransactions = await countTransactionsByCategory({
      categoriaId: id,
      usuarioId
    });

    if (linkedTransactions > 0) {
      throw createHttpError(409, "Categoria em uso por lancamentos.", "CATEGORY_IN_USE");
    }

    const removed = await deleteCategory({ id, usuarioId });
    if (!removed) {
      throw createHttpError(404, "Categoria nao encontrada.", "CATEGORY_NOT_FOUND");
    }
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      throw createHttpError(409, "Categoria em uso por lancamentos.", "CATEGORY_IN_USE");
    }
    throw error;
  }
}
