import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { TRANSACTIONS_STORAGE_KEY } from '@/constants/storageKeys'
import { useTransactions } from '@/hooks/useTransactions'
import { getTodayDateInput } from '@/utils/dates'

describe('useTransactions', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('carrega transacoes salvas no localStorage', () => {
    const storedList = [
      {
        id: 'tx-1',
        type: 'receita',
        description: 'Salario',
        amount: 5000,
        category: 'salario',
        date: getTodayDateInput(),
        createdAt: '2026-02-20T10:00:00.000Z',
        updatedAt: '2026-02-20T10:00:00.000Z',
      },
    ]

    localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(storedList))
    const { result } = renderHook(() => useTransactions())

    expect(result.current.transactions).toHaveLength(1)
    expect(result.current.transactions[0].id).toBe('tx-1')
  })

  it('trata JSON invalido sem quebrar', () => {
    localStorage.setItem(TRANSACTIONS_STORAGE_KEY, '{invalid json')
    const { result } = renderHook(() => useTransactions())

    expect(result.current.transactions).toEqual([])
  })

  it('adiciona, atualiza e remove transacao persistindo no storage', () => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('uuid-test')
    const { result } = renderHook(() => useTransactions())

    const payload = {
      type: 'despesa',
      description: 'Mercado',
      amount: 200,
      category: 'alimentacao',
      date: getTodayDateInput(),
    }

    act(() => {
      result.current.addTransaction(payload)
    })

    expect(result.current.transactions).toHaveLength(1)
    expect(result.current.transactions[0].id).toBe('uuid-test')

    const persistedAfterAdd = JSON.parse(localStorage.getItem(TRANSACTIONS_STORAGE_KEY))
    expect(persistedAfterAdd).toHaveLength(1)

    act(() => {
      result.current.updateTransaction('uuid-test', {
        ...payload,
        description: 'Mercado do mes',
        amount: 250,
      })
    })

    expect(result.current.transactions[0].description).toBe('Mercado do mes')
    expect(result.current.transactions[0].amount).toBe(250)

    act(() => {
      result.current.deleteTransaction('uuid-test')
    })

    expect(result.current.transactions).toEqual([])
    const persistedAfterDelete = JSON.parse(localStorage.getItem(TRANSACTIONS_STORAGE_KEY))
    expect(persistedAfterDelete).toEqual([])
  })
})
