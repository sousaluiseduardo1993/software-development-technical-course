import styles from './Header.module.css'

function Header() {
  return (
    <header className={styles.header}>
      <a className={styles.skipLink} href="#main-content">
        Ir para conteudo principal
      </a>

      <div className={`container ${styles.content}`}>
        <a className={styles.brand} href="#main-content">
          Dashboard de Servicos
        </a>

        <nav className={styles.nav} aria-label="Navegacao principal">
          <a className={styles.navLink} href="#main-content">
            Home
          </a>
          <a className={styles.navLink} href="#servicos">
            Servicos
          </a>
          <a className={styles.navLink} href="#contato">
            Contato
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Header
