import { describe, expect, it } from 'vitest'
import { validateTransactionInput } from '@/utils/validators'

describe('validateTransactionInput', () => {
  it('retorna erro para valor menor ou igual a zero', () => {
    const errors = validateTransactionInput({
      type: 'despesa',
      description: 'Almoco',
      amount: 0,
      category: 'alimentacao',
      date: '2026-02-20',
    })

    expect(errors.amount).toBeTruthy()
  })

  it('retorna erros para descricao curta e data invalida', () => {
    const errors = validateTransactionInput({
      type: 'receita',
      description: 'ab',
      amount: 100,
      category: 'salario',
      date: '',
    })

    expect(errors.description).toBeTruthy()
    expect(errors.date).toBeTruthy()
  })
})
