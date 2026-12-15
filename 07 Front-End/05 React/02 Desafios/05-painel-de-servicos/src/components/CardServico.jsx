import styles from './CardServico.module.css'

function CardServico({ servico }) {
  const headingId = `servico-${servico.id}-title`

  return (
    <article className={styles.card} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.title}>
        {servico.titulo}
      </h3>
      <p className={styles.description}>{servico.descricao}</p>
      <button type="button" className={styles.button} aria-label={`Saiba mais sobre ${servico.titulo}`}>
        Saiba mais
      </button>
    </article>
  )
}

export default CardServico
