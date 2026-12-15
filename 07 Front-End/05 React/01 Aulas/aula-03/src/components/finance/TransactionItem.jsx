import Button from '@/components/ui/Button'
import { formatDisplayDate, formatCurrency } from '@/utils/formatters'
import styles from './TransactionItem.module.css'

function formatCategoryLabel(category) {
  if (!category) {
    return 'Sem categoria'
  }

  return category.charAt(0).toUpperCase() + category.slice(1)
}

export default function TransactionItem({ item, onEdit, onDelete }) {
  return (
    <li className={styles.item}>
      <div className={styles.content}>
        <div className={styles.primaryInfo}>
          <strong className={styles.description}>{item.description}</strong>
          <span className={styles.meta}>
            {formatCategoryLabel(item.category)} • {formatDisplayDate(item.date)}
          </span>
        </div>

        <div className={styles.amountBlock}>
          <span className={`${styles.typeBadge} ${item.type === 'receita' ? styles.incomeBadge : styles.expenseBadge}`}>
            {item.type}
          </span>
          <strong className={`${styles.amount} ${item.type === 'receita' ? styles.income : styles.expense}`}>
            {formatCurrency(item.amount)}
          </strong>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => onEdit(item.id)}>
          Editar
        </Button>
        <Button variant="danger" onClick={() => onDelete(item.id)}>
          Excluir
        </Button>
      </div>
    </li>
  )
}
