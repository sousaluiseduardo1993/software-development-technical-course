import { Component } from 'react'
import styles from './ErrorBoundary.module.css'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Render error captured by ErrorBoundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className={`container ${styles.main}`}>
          <section className={`panel ${styles.errorPanel}`} role="alert" aria-live="assertive">
            <h1>Algo deu errado</h1>
            <p>Recarregue a pagina para tentar novamente.</p>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
