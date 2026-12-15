function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        
        <div className="footer-col">
          <h3>Luis Eduardo Advocacia</h3>
          <p>
            Excelência jurídica com estratégia e compromisso.
            Atuação personalizada para empresas e pessoas físicas.
          </p>
        </div>

        <div className="footer-col">
          <h4>Áreas de Atuação</h4>
          <ul>
            <li>Direito Civil</li>
            <li>Direito Trabalhista</li>
            <li>Direito Empresarial</li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contato</h4>
          <p>Email: usuario-06@example.com</p>
          <p>Telefone: (00) 00000-0000</p>
          <p>Brasília, Distrito Federal</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Luis Eduardo Advocacia. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
