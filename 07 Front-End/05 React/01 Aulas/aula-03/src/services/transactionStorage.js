import { TRANSACTIONS_STORAGE_KEY } from '@/constants/storageKeys'

function hasStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage)
}

function isValidTransactionRecord(transaction) {
  return (
    transaction &&
    typeof transaction.id === 'string' &&
    typeof transaction.type === 'string' &&
    typeof transaction.description === 'string' &&
    typeof transaction.category === 'string' &&
    typeof transaction.date === 'string' &&
    typeof transaction.createdAt === 'string' &&
    typeof transaction.updatedAt === 'string' &&
    Number.isFinite(Number(transaction.amount))
  )
}

export function getAll() {
  if (!hasStorage()) {
    return []
  }

  const raw = window.localStorage.getItem(TRANSACTIONS_STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter(isValidTransactionRecord)
  } catch {
    return []
  }
}

export function saveAll(list) {
  if (!hasStorage()) {
    return
  }

  if (!Array.isArray(list)) {
    window.localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify([]))
    return
  }

  window.localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(list))
}

export const transactionStorage = {
  getAll,
  saveAll,
}
