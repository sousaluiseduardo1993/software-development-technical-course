import { useId, useState } from "react";

function FaqItem({ pergunta, resposta }) {
  const [aberto, setAberto] = useState(false);
  const respostaId = useId();

  return (
    <div className="faq-item">
      <button
        type="button"
        aria-expanded={aberto}
        aria-controls={respostaId}
        onClick={() => setAberto((valorAtual) => !valorAtual)}
      >
        {pergunta}
      </button>

      {aberto && <p id={respostaId}>{resposta}</p>}
    </div>
  );
}

export default FaqItem;
