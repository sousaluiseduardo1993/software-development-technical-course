import Container from '../ui/Container';
import { siteInfo } from '../../data/siteContent';
import './Footer.css';

const Footer = () => {
  return (
    <footer id="contato" className="footer" aria-labelledby="footer-title">
      <Container>
        <div className="footer-grid">
          <div className="footer-brand">
            <h3 id="footer-title">{siteInfo.name}</h3>
            <p>
              Projeto de {siteInfo.locationShort} dedicado à adoção responsável de cães e ao cuidado
              integral das famílias que os recebem.
            </p>
            <div className="footer-links">
              <a href={siteInfo.social.instagram} aria-label="Instagram">Instagram</a>
              <a href={siteInfo.social.facebook} aria-label="Facebook">Facebook</a>
              <a href={siteInfo.social.whatsapp} aria-label="WhatsApp">WhatsApp</a>
            </div>
          </div>
          <div className="footer-contact">
            <h4>Contato</h4>
            <address>
              <p>{siteInfo.address}</p>
              <p>{siteInfo.phone}</p>
              <p>{siteInfo.email}</p>
            </address>
          </div>
          <div className="footer-hours">
            <h4>Horários {siteInfo.year}</h4>
            <p>Segunda a sexta: 9h às 18h</p>
            <p>Sábados: 9h às 14h</p>
            <p>Domingos: visitas agendadas</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {siteInfo.year} {siteInfo.name}. Todos os direitos reservados.</p>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
