import Button from "../components/Button";

function Hero() {
  return (
    <section className="hero">
      <div className="container hero-content">
        <h2>Advocacia estratégica com ética, técnica e resultado</h2>

        <p>
          Luis Eduardo oferece atendimento jurídico personalizado para
          pessoas e empresas em Brasília, Distrito Federal.
        </p>

        <Button text="Agendar Consulta" />
      </div>
    </section>
  );
}

export default Hero;
