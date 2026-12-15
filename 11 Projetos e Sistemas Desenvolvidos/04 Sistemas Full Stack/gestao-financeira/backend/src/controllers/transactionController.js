import {
  createUserTransaction,
  deleteUserTransaction,
  listUserTransactions,
  updateUserTransaction
} from "../services/transactionService.js";

export async function listTransactions(req, res, next) {
  try {
    const data = await listUserTransactions(req.auth.userId, req.query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

export async function createTransaction(req, res, next) {
  try {
    const transaction = await createUserTransaction(req.auth.userId, req.body);
    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
}

export async function updateTransaction(req, res, next) {
  try {
    const transaction = await updateUserTransaction(req.auth.userId, req.params.id, req.body);
    res.json(transaction);
  } catch (error) {
    next(error);
  }
}

export async function deleteTransaction(req, res, next) {
  try {
    await deleteUserTransaction(req.auth.userId, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
