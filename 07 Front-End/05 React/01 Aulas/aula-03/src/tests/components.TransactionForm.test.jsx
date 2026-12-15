import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TransactionForm from '@/components/finance/TransactionForm'

const categories = [
  { value: 'salario', label: 'Salario' },
  { value: 'alimentacao', label: 'Alimentacao' },
]

describe('TransactionForm', () => {
  it('envia payload valido para onSubmit', () => {
    const onSubmit = vi.fn()

    render(
      <TransactionForm
        initialData={null}
        onSubmit={onSubmit}
        onCancelEdit={vi.fn()}
        categories={categories}
      />,
    )

    fireEvent.change(screen.getByLabelText('Tipo'), { target: { value: 'receita' } })
    fireEvent.change(screen.getByLabelText('Descricao'), { target: { value: ' Salario mensal ' } })
    fireEvent.change(screen.getByLabelText('Valor (R$)'), { target: { value: '3200.5' } })
    fireEvent.change(screen.getByLabelText('Categoria'), { target: { value: 'salario' } })
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '2026-02-20' } })

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar transacao' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith({
      type: 'receita',
      description: 'Salario mensal',
      amount: 3200.5,
      category: 'salario',
      date: '2026-02-20',
    })
  })

  it('mostra erros e nao envia quando formulario esta invalido', () => {
    const onSubmit = vi.fn()

    render(
      <TransactionForm
        initialData={null}
        onSubmit={onSubmit}
        onCancelEdit={vi.fn()}
        categories={categories}
      />,
    )

    fireEvent.change(screen.getByLabelText('Descricao'), { target: { value: 'ab' } })
    fireEvent.change(screen.getByLabelText('Valor (R$)'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Data'), { target: { value: '' } })

    fireEvent.click(screen.getByRole('button', { name: 'Adicionar transacao' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('A descricao deve ter entre 3 e 80 caracteres.')).toBeInTheDocument()
    expect(screen.getByText('Informe um valor maior que zero.')).toBeInTheDocument()
    expect(screen.getByText('Informe uma data valida.')).toBeInTheDocument()
  })
})
