function Header() {
  return (
    <header className="header">
      <div className="container header-content">
        <h1 className="logo">Luis Eduardo Advocacia</h1>

        <nav className="nav" aria-label="Navegação principal">
          <a href="#inicio">Início</a>
          <a href="#areas">Áreas de Atuação</a>
          <a href="#sobre">Sobre</a>
          <a href="#faq">Perguntas Frequentes</a>
          <a href="#contato">Contato</a>
        </nav>
      </div>
    </header>
  );
}

export default Header;
