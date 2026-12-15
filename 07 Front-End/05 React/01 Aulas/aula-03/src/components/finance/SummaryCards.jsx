import Card from '@/components/ui/Card'
import { formatCurrency } from '@/utils/formatters'
import styles from './SummaryCards.module.css'

export default function SummaryCards({ summary }) {
  return (
    <section className={styles.grid} aria-label="Resumo financeiro do mes">
      <Card>
        <p className={styles.label}>Receitas</p>
        <strong className={`${styles.value} ${styles.income}`}>{formatCurrency(summary.income)}</strong>
      </Card>
      <Card>
        <p className={styles.label}>Despesas</p>
        <strong className={`${styles.value} ${styles.expense}`}>{formatCurrency(summary.expense)}</strong>
      </Card>
      <Card>
        <p className={styles.label}>Saldo</p>
        <strong className={`${styles.value} ${summary.balance >= 0 ? styles.income : styles.expense}`}>
          {formatCurrency(summary.balance)}
        </strong>
      </Card>
    </section>
  )
}
