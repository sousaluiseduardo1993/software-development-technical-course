import { AppError } from "#shared/errors/app-error.js";
import { emailValido, normalizarEmail } from "#shared/validation/email-validation.js";
import { parseTrimmedString } from "#shared/parsing/parse.js";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "#shared/security/password.js";

export function validarAtualizacaoPerfil(payload = {}) {
  return {
    nome: parseTrimmedString(payload.nome, {
      field: "nome",
      minLength: 1,
      maxLength: 120,
    }),
    telefone: parseTrimmedString(payload.telefone, {
      field: "telefone",
      maxLength: 30,
      allowNull: true,
    }),
    idioma:
      parseTrimmedString(payload.idioma, {
        field: "idioma",
        maxLength: 16,
        defaultValue: "pt-BR",
      }) || "pt-BR",
    fuso_horario:
      parseTrimmedString(payload.fuso_horario, {
        field: "fuso_horario",
        maxLength: 64,
        defaultValue: "America/Sao_Paulo",
      }) || "America/Sao_Paulo",
  };
}

export function validarEmail(payload = {}) {
  const email = normalizarEmail(payload.email || "");
  if (!emailValido(email)) {
    throw new AppError("Informe um e-mail valido.", 400, "VALIDACAO_EMAIL");
  }
  return email;
}

export function validarTrocaSenha(payload = {}) {
  const senhaAtual = String(payload.senha_atual || "");
  const novaSenha = String(payload.nova_senha || "");

  if (
    !senhaAtual
    || senhaAtual.length > PASSWORD_MAX_LENGTH
    || novaSenha.length < PASSWORD_MIN_LENGTH
    || novaSenha.length > PASSWORD_MAX_LENGTH
  ) {
    throw new AppError("Senha atual e nova senha valida sao obrigatorias.", 400, "VALIDACAO_SENHA");
  }

  return { senhaAtual, novaSenha };
}

export function validarPreferencias(payload = {}) {
  const canais = payload.canais && typeof payload.canais === "object" ? payload.canais : {};
  const categorias = payload.categorias && typeof payload.categorias === "object" ? payload.categorias : {};
  const frequencia = ["instant", "daily", "weekly"].includes(String(payload.frequencia || "").toLowerCase())
    ? String(payload.frequencia).toLowerCase()
    : "instant";

  return {
    canais_json: JSON.stringify({
      push: canais.push ?? true,
      email: canais.email ?? true,
      sms: canais.sms ?? false,
    }),
    categorias_json: JSON.stringify({
      habitos: categorias.habitos ?? true,
      refeicoes: categorias.refeicoes ?? true,
      treinos: categorias.treinos ?? true,
      agenda: categorias.agenda ?? true,
      cobranca: categorias.cobranca ?? true,
      produto: categorias.produto ?? true,
    }),
    frequencia,
  };
}
