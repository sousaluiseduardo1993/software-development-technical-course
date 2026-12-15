import Button from '../ui/Button';
import './DogCard.css';

const DogCard = ({ name, age, breed, location, image, description, temperaments }) => {
  return (
    <article className="dog-card">
      <figure className="dog-card__media">
        <img src={image} alt={`Cão chamado ${name}`} loading="lazy" />
      </figure>
      <div className="dog-card__body">
        <h3>{name}</h3>
        <p className="dog-card__meta">{breed} · {age}</p>
        <p className="dog-card__location">{location}</p>
        <p className="dog-card__description">{description}</p>
        <div className="dog-card__tags">
          {temperaments?.map((temp, index) => (
            <span key={index} className="dog-tag">{temp}</span>
          ))}
        </div>
        <Button variant="primary" fullWidth href="#contato">Quero Adotar</Button>
      </div>
    </article>
  );
};

export default DogCard;
