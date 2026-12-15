import FaqItem from "../components/FaqItem";

const perguntasFrequentes = [
  {
    pergunta: "O escritório atende online?",
    resposta: "Sim, atendemos clientes em todo o Brasil.",
  },
  {
    pergunta: "Como agendar uma consulta?",
    resposta: "Entre em contato pelo formulário para solicitar atendimento.",
  },
  {
    pergunta: "Quais áreas de atuação são atendidas?",
    resposta: "Atuamos nas áreas de Direito Civil, Trabalhista e Empresarial.",
  },
];

function Faq() {
  return (
    <section id="faq" className="faq">
      <div className="container faq-content">
        <h2>Perguntas Frequentes</h2>

        <div className="faq-list">
          {perguntasFrequentes.map((item) => (
            <FaqItem
              key={item.pergunta}
              pergunta={item.pergunta}
              resposta={item.resposta}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default Faq;
