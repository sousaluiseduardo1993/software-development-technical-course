import Container from '../ui/Container';
import SectionTitle from '../ui/SectionTitle';
import { siteInfo } from '../../data/siteContent';
import heroBg from '../../assets/images/hero-bg.jpg';
import './AboutSection.css';

const AboutSection = () => {
  return (
    <section id="sobre" className="about" aria-labelledby="about-title">
      <Container>
        <SectionTitle
          eyebrow="Sobre o projeto"
          title="Adote Seu Cão: o ponto de encontro do DF com a adoção consciente."
          subtitle={`Nascemos em ${siteInfo.city} para integrar protetores, clínicas parceiras e famílias em busca de um novo companheiro.`}
        />
        <div className="about-grid">
          <div className="about-text">
            <p>
              Nosso modelo prioriza bem-estar e informação: avaliamos perfil, rotina e espaço da família,
              orientamos sobre adaptação e oferecemos suporte comportamental. Cada cão passa por consulta
              clínica, vacinação e castração antes de chegar ao novo lar.
            </p>
            <p>
              Trabalhamos com feiras mensais em Brasília, visitas guiadas e atendimento digital para facilitar
              o encontro entre pessoas e cães. O objetivo é reduzir o abandono e fortalecer laços duradouros.
            </p>
          </div>
          <figure className="about-card">
            <img
              src={heroBg}
              alt={`Cão resgatado pronto para adoção em ${siteInfo.city}`}
              loading="lazy"
            />
          </figure>
        </div>
      </Container>
    </section>
  );
};

export default AboutSection;
