import Container from '../ui/Container';
import SectionTitle from '../ui/SectionTitle';
import BenefitCard from '../cards/BenefitCard';
import { benefits } from '../../data/benefits';
import './BenefitsSection.css';

const BenefitsSection = () => {
  return (
    <section id="beneficios" className="benefits" aria-labelledby="benefits-title">
      <Container>
        <SectionTitle
          eyebrow="Por que adotar"
          title="Um processo estruturado para um vínculo duradouro."
          subtitle="O foco é cuidar do cão e da família, do primeiro contato ao acompanhamento pós-adoção."
        />
        <div className="benefits-grid">
          {benefits.map((benefit) => (
            <BenefitCard key={benefit.title} {...benefit} />
          ))}
        </div>
      </Container>
    </section>
  );
};

export default BenefitsSection;
