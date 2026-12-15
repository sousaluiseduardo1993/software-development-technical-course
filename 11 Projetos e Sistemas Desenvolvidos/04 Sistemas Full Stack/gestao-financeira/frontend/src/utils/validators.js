const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isBlank(value) {
  return String(value ?? "").trim().length === 0;
}

export function validateLoginForm(form) {
  if (isBlank(form.email) || isBlank(form.senha)) {
    return "Informe email e senha.";
  }

  if (!EMAIL_PATTERN.test(String(form.email).trim().toLowerCase())) {
    return "Informe um email valido.";
  }

  return "";
}

export function validateRegisterForm(form) {
  if (isBlank(form.nome) || isBlank(form.email) || isBlank(form.senha)) {
    return "Preencha nome, email e senha.";
  }

  if (String(form.nome).trim().length < 2) {
    return "Nome deve ter pelo menos 2 caracteres.";
  }

  if (!EMAIL_PATTERN.test(String(form.email).trim().toLowerCase())) {
    return "Informe um email valido.";
  }

  if (String(form.senha).length < 6) {
    return "Senha deve ter pelo menos 6 caracteres.";
  }

  return "";
}

export function validateCategoryForm(form) {
  if (isBlank(form.nome)) {
    return "Nome da categoria e obrigatorio.";
  }

  const tipo = String(form.tipo ?? "").trim();
  if (!["receita", "despesa"].includes(tipo)) {
    return "Tipo deve ser receita ou despesa.";
  }

  return "";
}

export function validateTransactionForm(form) {
  if (
    isBlank(form.descricao) ||
    isBlank(form.valor) ||
    isBlank(form.tipo) ||
    isBlank(form.data_lancamento) ||
    isBlank(form.categoria_id)
  ) {
    return "Preencha todos os campos do lancamento.";
  }

  const numericValue = Number(form.valor);
  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return "Valor deve ser numerico e maior que zero.";
  }

  if (!["receita", "despesa"].includes(String(form.tipo))) {
    return "Tipo deve ser receita ou despesa.";
  }

  return "";
}
