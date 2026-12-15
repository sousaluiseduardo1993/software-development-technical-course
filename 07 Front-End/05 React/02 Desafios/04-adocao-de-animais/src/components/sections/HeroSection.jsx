import Container from '../ui/Container';
import Button from '../ui/Button';
import { siteInfo } from '../../data/siteContent';
import heroMain from '../../assets/images/hero-main.jpg';
import './HeroSection.css';

const HeroSection = () => {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <Container className="hero-inner">
        <div className="hero-content">
          <p className="hero-eyebrow">Programa de adoção {siteInfo.year}</p>
          <h1 id="hero-title">Adote Seu Cão em {siteInfo.city} e transforme duas vidas.</h1>
          <p className="hero-lead">
            Conectamos famílias do DF a cães resgatados com triagem veterinária, acompanhamento pós-adoção
            e orientação completa para uma adoção segura.
          </p>
          <div className="hero-actions">
            <Button variant="primary" href="#caes">Ver cães</Button>
            <Button variant="secondary" href="#contato">Agendar visita</Button>
          </div>
          <ul className="hero-meta">
            <li>Triagem 100% veterinária</li>
            <li>Rede parceira no DF</li>
            <li>Suporte pós-adoção</li>
          </ul>
        </div>
        <figure className="hero-card">
          <span className="hero-badge">{siteInfo.name}</span>
          <img src={heroMain} alt={`Cão resgatado pronto para adoção em ${siteInfo.city}`} />
          <figcaption>Centro de adoção do Distrito Federal.</figcaption>
        </figure>
      </Container>
    </section>
  );
};

export default HeroSection;
