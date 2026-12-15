import { useMemo, useState } from 'react'
import SummaryCards from '@/components/finance/SummaryCards'
import TransactionForm from '@/components/finance/TransactionForm'
import TransactionList from '@/components/finance/TransactionList'
import Header from '@/components/layout/Header'
import PageContainer from '@/components/layout/PageContainer'
import { FINANCE_CATEGORIES } from '@/constants/categories'
import { useTransactions } from '@/hooks/useTransactions'
import styles from './FinancePage.module.css'

export default function FinancePage() {
  const { monthlyTransactions, summary, addTransaction, updateTransaction, deleteTransaction, getTransactionById } =
    useTransactions()

  const [editingId, setEditingId] = useState(null)

  const editingTransaction = useMemo(() => {
    if (!editingId) {
      return null
    }

    return getTransactionById(editingId)
  }, [editingId, getTransactionById])

  const handleSubmit = (input) => {
    if (editingId) {
      updateTransaction(editingId, input)
      setEditingId(null)
      return
    }

    addTransaction(input)
  }

  const handleEdit = (id) => {
    setEditingId(id)
  }

  const handleDelete = (id) => {
    const item = getTransactionById(id)
    const description = item ? `"${item.description}"` : 'esta transacao'
    const confirmed = window.confirm(`Deseja excluir ${description}?`)

    if (!confirmed) {
      return
    }

    deleteTransaction(id)

    if (editingId === id) {
      setEditingId(null)
    }
  }

  return (
    <PageContainer>
      <Header title="Controle Financeiro" subtitle="Registre receitas e despesas para acompanhar seu mes." />

      <div className={styles.pageContent}>
        <SummaryCards summary={summary} />

        <section className={styles.mainGrid}>
          <TransactionForm
            key={editingId ?? 'new-transaction'}
            initialData={editingTransaction}
            onSubmit={handleSubmit}
            onCancelEdit={() => setEditingId(null)}
            categories={FINANCE_CATEGORIES}
          />
          <TransactionList items={monthlyTransactions} onEdit={handleEdit} onDelete={handleDelete} />
        </section>
      </div>
    </PageContainer>
  )
}
