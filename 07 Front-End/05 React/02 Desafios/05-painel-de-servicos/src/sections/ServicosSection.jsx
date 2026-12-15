import CardServico from '../components/CardServico'
import { getActiveServices } from '../utils/services'
import styles from './ServicosSection.module.css'

function ServicosSection() {
  const services = getActiveServices()

  if (services.length === 0) {
    return (
      <section
        className={`container panel ${styles.section}`}
        id="servicos"
        aria-labelledby="servicos-title"
      >
        <h2 id="servicos-title" className={styles.title}>
          Nossos Servicos
        </h2>
        <p className={styles.emptyState} role="status">
          Nenhum servico disponivel no momento.
        </p>
      </section>
    )
  }

  return (
    <section className={`container panel ${styles.section}`} id="servicos" aria-labelledby="servicos-title">
      <h2 id="servicos-title" className={styles.title}>
        Nossos Servicos
      </h2>

      <div className={styles.grid}>
        {services.map((servico) => (
          <CardServico key={servico.id} servico={servico} />
        ))}
      </div>
    </section>
  )
}

export default ServicosSection
