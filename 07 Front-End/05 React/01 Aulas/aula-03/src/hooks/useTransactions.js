import { useMemo, useState } from 'react'
import { transactionStorage } from '@/services/transactionStorage'
import { calculateSummary } from '@/utils/calculations'
import { isDateInCurrentMonth } from '@/utils/dates'
import { validateTransactionInput } from '@/utils/validators'

function normalizeInput(input) {
  return {
    type: String(input.type).trim(),
    description: String(input.description).trim(),
    amount: Number(input.amount),
    category: String(input.category).trim(),
    date: String(input.date).trim(),
  }
}

function buildValidationError(errors) {
  const error = new Error('Dados de transacao invalidos.')
  error.validationErrors = errors
  return error
}

export function useTransactions() {
  const [transactions, setTransactions] = useState(() => transactionStorage.getAll())

  const monthlyTransactions = useMemo(
    () => transactions.filter((item) => isDateInCurrentMonth(item.date)),
    [transactions],
  )

  const summary = useMemo(() => calculateSummary(transactions), [transactions])

  const persistList = (nextList) => {
    setTransactions(nextList)
    transactionStorage.saveAll(nextList)
  }

  const addTransaction = (input) => {
    const errors = validateTransactionInput(input)
    if (Object.keys(errors).length > 0) {
      throw buildValidationError(errors)
    }

    const now = new Date().toISOString()
    const transaction = {
      id: crypto.randomUUID(),
      ...normalizeInput(input),
      createdAt: now,
      updatedAt: now,
    }

    const nextList = [transaction, ...transactions]
    persistList(nextList)
    return transaction
  }

  const updateTransaction = (id, input) => {
    const errors = validateTransactionInput(input)
    if (Object.keys(errors).length > 0) {
      throw buildValidationError(errors)
    }

    const current = transactions.find((item) => item.id === id)
    if (!current) {
      return null
    }

    const nextItem = {
      ...current,
      ...normalizeInput(input),
      updatedAt: new Date().toISOString(),
    }

    const nextList = transactions.map((item) => (item.id === id ? nextItem : item))
    persistList(nextList)
    return nextItem
  }

  const deleteTransaction = (id) => {
    const nextList = transactions.filter((item) => item.id !== id)
    if (nextList.length === transactions.length) {
      return false
    }

    persistList(nextList)
    return true
  }

  const getTransactionById = (id) => transactions.find((item) => item.id === id) ?? null

  return {
    transactions,
    monthlyTransactions,
    summary,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    getTransactionById,
  }
}
