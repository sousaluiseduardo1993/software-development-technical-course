import Container from '../ui/Container';
import SectionTitle from '../ui/SectionTitle';
import Button from '../ui/Button';
import DogCard from '../cards/DogCard';
import { dogs } from '../../data/dogs';
import './DogsSection.css';

const DogsSection = () => {
  return (
    <section id="caes" className="dogs" aria-labelledby="dogs-title">
      <Container>
        <SectionTitle
          eyebrow="Adoções em Brasília"
          title="Três histórias esperando por você."
          subtitle="Cães vacinados, microchipados e prontos para a nova rotina."
          align="center"
        />
        <div className="dogs-grid">
          {dogs.map((dog) => (
            <DogCard key={dog.id} {...dog} />
          ))}
        </div>
        <div className="dogs-cta">
          <Button variant="secondary" href="#contato">Ver agenda de visitas</Button>
        </div>
      </Container>
    </section>
  );
};

export default DogsSection;
