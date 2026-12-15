import Card from '@/components/ui/Card'
import styles from './EmptyState.module.css'

export default function EmptyState({ title, description }) {
  return (
    <Card>
      <div className={styles.wrapper}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>
    </Card>
  )
}
