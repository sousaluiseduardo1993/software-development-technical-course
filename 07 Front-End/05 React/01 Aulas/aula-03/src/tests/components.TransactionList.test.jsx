import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TransactionList from '@/components/finance/TransactionList'

describe('TransactionList', () => {
  it('renderiza empty state quando nao ha transacoes', () => {
    render(<TransactionList items={[]} onEdit={vi.fn()} onDelete={vi.fn()} />)

    expect(screen.getByText('Nenhuma transacao no mes atual')).toBeInTheDocument()
  })

  it('aciona callbacks de editar e excluir', () => {
    const onEdit = vi.fn()
    const onDelete = vi.fn()
    const items = [
      {
        id: 'tx-1',
        type: 'despesa',
        description: 'Conta de luz',
        amount: 180,
        category: 'moradia',
        date: '2026-02-20',
      },
    ]

    render(<TransactionList items={items} onEdit={onEdit} onDelete={onDelete} />)

    fireEvent.click(screen.getByRole('button', { name: 'Editar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }))

    expect(onEdit).toHaveBeenCalledWith('tx-1')
    expect(onDelete).toHaveBeenCalledWith('tx-1')
  })
})
