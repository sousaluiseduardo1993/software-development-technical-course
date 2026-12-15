import { describe, expect, it } from 'vitest'
import { calculateSummary } from '@/utils/calculations'

describe('calculateSummary', () => {
  it('calcula receitas, despesas e saldo do mes atual', () => {
    const referenceDate = new Date('2026-02-20T10:00:00')
    const transactions = [
      { type: 'receita', amount: 4000, date: '2026-02-01' },
      { type: 'despesa', amount: 1200, date: '2026-02-10' },
      { type: 'despesa', amount: 300, date: '2026-02-12' },
    ]

    expect(calculateSummary(transactions, referenceDate)).toEqual({
      income: 4000,
      expense: 1500,
      balance: 2500,
    })
  })

  it('ignora transacoes fora do mes de referencia', () => {
    const referenceDate = new Date('2026-02-20T10:00:00')
    const transactions = [
      { type: 'receita', amount: 1000, date: '2026-01-31' },
      { type: 'despesa', amount: 250, date: '2026-03-01' },
      { type: 'receita', amount: 500, date: '2026-02-15' },
    ]

    expect(calculateSummary(transactions, referenceDate)).toEqual({
      income: 500,
      expense: 0,
      balance: 500,
    })
  })
})
