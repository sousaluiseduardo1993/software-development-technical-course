import { isDateInCurrentMonth } from '@/utils/dates'

export function calculateSummary(transactions, referenceDate = new Date()) {
  const summary = {
    income: 0,
    expense: 0,
    balance: 0,
  }

  if (!Array.isArray(transactions) || transactions.length === 0) {
    return summary
  }

  for (const transaction of transactions) {
    if (!isDateInCurrentMonth(transaction?.date, referenceDate)) {
      continue
    }

    const amount = Number(transaction?.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      continue
    }

    if (transaction?.type === 'receita') {
      summary.income += amount
      continue
    }

    if (transaction?.type === 'despesa') {
      summary.expense += amount
    }
  }

  summary.balance = summary.income - summary.expense
  return summary
}
