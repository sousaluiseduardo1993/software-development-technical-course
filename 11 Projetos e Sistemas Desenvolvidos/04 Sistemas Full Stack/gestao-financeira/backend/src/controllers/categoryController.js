import {
  createUserCategory,
  deleteUserCategory,
  listUserCategories,
  updateUserCategory
} from "../services/categoryService.js";

export async function listCategories(req, res, next) {
  try {
    const categories = await listUserCategories(req.auth.userId);
    res.json(categories);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await createUserCategory(req.auth.userId, req.body);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await updateUserCategory(req.auth.userId, req.params.id, req.body);
    res.json(category);
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    await deleteUserCategory(req.auth.userId, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
