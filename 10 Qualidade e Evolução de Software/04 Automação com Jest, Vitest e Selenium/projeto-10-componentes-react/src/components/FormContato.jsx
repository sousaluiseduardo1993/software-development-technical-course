import { useState } from "react";

function FormContato() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erros, setErros] = useState({});
  const [sucesso, setSucesso] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    const novosErros = {};

    if (!nome.trim()) {
      novosErros.nome = "Nome é obrigatório";
    }

    if (!email.trim() || !email.includes("@")) {
      novosErros.email = "Email inválido";
    }

    if (!mensagem.trim() || mensagem.trim().length < 10) {
      novosErros.mensagem = "Mensagem muito curta";
    }

    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      setSucesso(false);
      return;
    }

    setSucesso(true);
    setNome("");
    setEmail("");
    setMensagem("");
  }

  return (
    <section id="contato" className="contato">
      <div className="container contato-content">
        <h2>Contato</h2>

        <form className="form-contato" noValidate onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="nome">Nome</label>
            <input
              id="nome"
              name="nome"
              type="text"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
            />
            {erros.nome && <p className="form-error">{erros.nome}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            {erros.email && <p className="form-error">{erros.email}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="mensagem">Mensagem</label>
            <textarea
              id="mensagem"
              name="mensagem"
              rows="5"
              value={mensagem}
              onChange={(event) => setMensagem(event.target.value)}
            />
            {erros.mensagem && <p className="form-error">{erros.mensagem}</p>}
          </div>

          <button className="btn-primary" type="submit">
            Enviar
          </button>

          {sucesso && (
            <p className="form-success">Mensagem enviada com sucesso</p>
          )}
        </form>
      </div>
    </section>
  );
}

export default FormContato;
