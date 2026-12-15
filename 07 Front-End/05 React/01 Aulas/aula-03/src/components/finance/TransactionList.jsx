import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'
import TransactionItem from '@/components/finance/TransactionItem'
import styles from './TransactionList.module.css'

export default function TransactionList({ items, onEdit, onDelete }) {
  if (!items.length) {
    return (
      <EmptyState
        title="Nenhuma transacao no mes atual"
        description="Adicione uma receita ou despesa para comecar seu controle financeiro."
      />
    )
  }

  return (
    <Card>
      <h2 className={styles.title}>Transacoes do mes</h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <TransactionItem key={item.id} item={item} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>
    </Card>
  )
}
