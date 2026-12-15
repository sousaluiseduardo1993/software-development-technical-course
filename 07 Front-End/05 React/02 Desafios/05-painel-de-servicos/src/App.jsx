import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import ServicosSection from './sections/ServicosSection'

function App() {
  return (
    <ErrorBoundary>
      <Header />
      <main id="main-content" className="appMain">
        <ServicosSection />
      </main>
      <section id="contato" className="srOnly" aria-hidden="true">
        Contato
      </section>
    </ErrorBoundary>
  )
}

export default App
