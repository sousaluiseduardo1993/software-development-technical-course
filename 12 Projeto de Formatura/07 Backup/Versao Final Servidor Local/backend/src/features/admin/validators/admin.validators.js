import { AppError } from "#shared/errors/app-error.js";
import {
  parseBoolean,
  parsePositiveInt,
  parseTrimmedString,
} from "#shared/parsing/parse.js";
import { emailValido, normalizarEmail } from "#shared/validation/email-validation.js";

const PAPEIS_VALIDOS = new Set(["user", "admin"]);
const STATUS_PLANO_VALIDOS = new Set(["active", "canceled", "past_due"]);
const STATUS_CONTA_VALIDOS = new Set(["active", "blocked", "soft_deleted"]);
const STATUS_CONTA_EDITAVEIS = new Set(["active", "blocked"]);
const NIVEIS_PLANO_VALIDOS = new Set(["free", "trial", "pro"]);
const CICLOS_PLANO_VALIDOS = new Set(["monthly", "yearly"]);
const STATUS_FATURA_VALIDOS = new Set(["paid", "pending", "trial", "canceled"]);
const STATUS_AUDITORIA_VALIDOS = new Set(["SUCESSO", "FALHA"]);
const ACOES_MANUTENCAO = new Set([
  "notificacoes_marcar_lidas",
  "notificacoes_excluir_lidas",
  "sessoes_excluir_revogadas",
  "logins_excluir",
  "habitos_desativar",
  "habitos_excluir_inativos",
  "dados_excluir_periodo",
]);
const MODULOS_LIMPEZA = new Set(["treinos", "refeicoes", "hidratacao", "agenda"]);

function validarCampoOpcional(value, maxLength = 160) {
  const parsed = parseTrimmedString(value, {
    field: "valor",
    minLength: 0,
    maxLength,
    allowNull: true,
    defaultValue: "",
  });
  return parsed == null || parsed === "" ? "" : parsed;
}

function validarDataFiltro(value, field) {
  const texto = validarCampoOpcional(value, 32);
  if (!texto) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    throw new AppError(`${field} invalida. Use YYYY-MM-DD.`, 400, "VALIDACAO_DADOS");
  }
  return texto;
}

function validarMotivoObrigatorio(value, field = "motivo") {
  return parseTrimmedString(value, {
    field,
    minLength: 8,
    maxLength: 255,
  });
}

export function validarUsuarioIdAdmin(valor) {
  return parsePositiveInt(valor, { field: "usuario_id" });
}

export function validarFaturaIdAdmin(valor) {
  return parsePositiveInt(valor, { field: "fatura_id" });
}

export function validarFiltrosUsuariosAdmin(query = {}) {
  const termo = validarCampoOpcional(query.termo, 160);
  const papel = validarCampoOpcional(query.papel, 12).toLowerCase();
  const statusPlano = validarCampoOpcional(query.status_plano, 20).toLowerCase();
  const statusConta = validarCampoOpcional(query.status_conta, 20).toLowerCase();
  const incluirExcluidos = parseBoolean(query.incluir_excluidos, {
    field: "incluir_excluidos",
    defaultValue: false,
  });

  if (papel && !PAPEIS_VALIDOS.has(papel)) {
    throw new AppError("Filtro de papel invalido.", 400, "VALIDACAO_DADOS");
  }

  if (statusPlano && !STATUS_PLANO_VALIDOS.has(statusPlano)) {
    throw new AppError("Filtro de status do plano invalido.", 400, "VALIDACAO_DADOS");
  }

  if (statusConta && !STATUS_CONTA_VALIDOS.has(statusConta)) {
    throw new AppError("Filtro de status de conta invalido.", 400, "VALIDACAO_DADOS");
  }

  return {
    termo,
    papel,
    status_plano: statusPlano,
    status_conta: statusConta,
    incluir_excluidos: incluirExcluidos,
  };
}

export function validarFiltrosAuditoriaAdmin(query = {}) {
  const acao = validarCampoOpcional(query.acao, 80);
  const status = validarCampoOpcional(query.status, 20).toUpperCase();
  const adminIdRaw = validarCampoOpcional(query.admin_id, 20);
  const alvoIdRaw = validarCampoOpcional(query.alvo_id, 20);
  const de = validarDataFiltro(query.de, "Data inicial");
  const ate = validarDataFiltro(query.ate, "Data final");

  if (status && !STATUS_AUDITORIA_VALIDOS.has(status)) {
    throw new AppError("Filtro de status de auditoria invalido.", 400, "VALIDACAO_DADOS");
  }

  const admin_id = adminIdRaw ? parsePositiveInt(adminIdRaw, { field: "admin_id" }) : null;
  const alvo_id = alvoIdRaw ? parsePositiveInt(alvoIdRaw, { field: "alvo_id" }) : null;

  if (de && ate && de > ate) {
    throw new AppError("Periodo de auditoria invalido.", 400, "VALIDACAO_DADOS");
  }

  return {
    acao,
    status,
    admin_id,
    alvo_id,
    de,
    ate,
  };
}

export function validarPapel(payload = {}) {
  const papel = validarCampoOpcional(payload?.papel, 12).toLowerCase();
  if (!PAPEIS_VALIDOS.has(papel)) {
    throw new AppError("Papel invalido. Use user ou admin.", 400, "VALIDACAO_DADOS");
  }
  return {
    papel,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarSenhaStepUp(payload = {}) {
  const senha = String(payload?.senha || "");
  if (!senha || senha.length < 6 || senha.length > 72) {
    throw new AppError("Senha invalida para confirmacao administrativa.", 400, "VALIDACAO_DADOS");
  }
  return senha;
}

export function validarConviteAdmin(payload = {}) {
  const email = normalizarEmail(payload?.email);
  if (!emailValido(email)) {
    throw new AppError("Informe um e-mail valido para convite.", 400, "VALIDACAO_DADOS");
  }
  return {
    email,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarAcaoAdminComMotivo(payload = {}) {
  return {
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarEscopoManutencao(payload = {}, acaoForcada = "") {
  const acao = String(acaoForcada || validarCampoOpcional(payload?.acao, 60)).trim().toLowerCase();
  const modulo = validarCampoOpcional(payload?.modulo, 30).toLowerCase();
  const de = validarDataFiltro(payload?.de, "Data inicial");
  const ate = validarDataFiltro(payload?.ate, "Data final");

  if (!ACOES_MANUTENCAO.has(acao)) {
    throw new AppError("Acao de manutencao invalida.", 400, "VALIDACAO_DADOS");
  }
  if (de && ate && de > ate) {
    throw new AppError("Periodo de manutencao invalido.", 400, "VALIDACAO_DADOS");
  }
  if (["sessoes_excluir_revogadas", "logins_excluir", "habitos_desativar", "habitos_excluir_inativos"].includes(acao) && !ate) {
    throw new AppError("Informe a data limite da manutencao.", 400, "VALIDACAO_DADOS");
  }
  if (acao === "dados_excluir_periodo") {
    if (!MODULOS_LIMPEZA.has(modulo)) {
      throw new AppError("Modulo de limpeza invalido.", 400, "VALIDACAO_DADOS");
    }
    if (!de || !ate) {
      throw new AppError("Informe o periodo completo da limpeza.", 400, "VALIDACAO_DADOS");
    }
  }

  return { acao, modulo, de, ate };
}

export function validarExecucaoManutencao(payload = {}, emailAlvo = "", acaoForcada = "") {
  const escopo = validarEscopoManutencao(payload, acaoForcada);
  const totalEsperado = Number(payload?.total_esperado);
  if (!Number.isInteger(totalEsperado) || totalEsperado < 0) {
    throw new AppError("Total esperado invalido. Execute a pre-visualizacao novamente.", 400, "VALIDACAO_DADOS");
  }

  const destrutiva = !["notificacoes_marcar_lidas", "habitos_desativar"].includes(escopo.acao);
  if (destrutiva) {
    const confirmacao = validarCampoOpcional(payload?.confirmacao, 20).toUpperCase();
    const emailConfirmacao = normalizarEmail(payload?.email_confirmacao);
    if (confirmacao !== "LIMPAR" || emailConfirmacao !== normalizarEmail(emailAlvo)) {
      throw new AppError("Confirmacao da limpeza invalida.", 400, "CONFIRMACAO_INVALIDA");
    }
  }

  return {
    ...escopo,
    total_esperado: totalEsperado,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
    destrutiva,
  };
}

export function validarConfirmacaoExclusao(payload = {}, emailAlvo = "") {
  const confirmacao = validarCampoOpcional(payload?.confirmacao, 20).toUpperCase();
  const emailConfirmacao = normalizarEmail(payload?.email_confirmacao);
  const emailEsperado = normalizarEmail(emailAlvo);
  const motivo = validarMotivoObrigatorio(payload?.motivo, "motivo");

  if (confirmacao !== "EXCLUIR") {
    throw new AppError("Confirmacao invalida para exclusao.", 400, "VALIDACAO_DADOS");
  }

  if (!emailConfirmacao || emailConfirmacao !== emailEsperado) {
    throw new AppError("E-mail de confirmacao invalido para exclusao.", 400, "VALIDACAO_DADOS");
  }

  return {
    motivo,
  };
}

export function validarAtualizacaoStatusConta(payload = {}) {
  const status = validarCampoOpcional(payload?.status, 20).toLowerCase();
  if (!STATUS_CONTA_EDITAVEIS.has(status)) {
    throw new AppError("Status de conta invalido para atualizacao.", 400, "VALIDACAO_DADOS");
  }

  return {
    status,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarRestauracaoConta(payload = {}) {
  return {
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarResetSenhaAdmin(payload = {}) {
  const canal = validarCampoOpcional(payload?.canal, 12).toLowerCase() || "web";
  const canalFinal = ["web", "mobile"].includes(canal) ? canal : "web";

  return {
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
    canal: canalFinal,
  };
}

export function validarAjustePlano(payload = {}) {
  const nivel = validarCampoOpcional(payload?.nivel, 12).toLowerCase();
  const ciclo = validarCampoOpcional(payload?.ciclo, 12).toLowerCase();
  const status = validarCampoOpcional(payload?.status, 20).toLowerCase();

  if (!NIVEIS_PLANO_VALIDOS.has(nivel)) {
    throw new AppError("Nivel de plano invalido.", 400, "VALIDACAO_DADOS");
  }

  if (!CICLOS_PLANO_VALIDOS.has(ciclo)) {
    throw new AppError("Ciclo de plano invalido.", 400, "VALIDACAO_DADOS");
  }

  if (!STATUS_PLANO_VALIDOS.has(status)) {
    throw new AppError("Status de plano invalido.", 400, "VALIDACAO_DADOS");
  }

  return {
    nivel,
    ciclo,
    status,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}

export function validarAjusteStatusFatura(payload = {}) {
  const status = validarCampoOpcional(payload?.status, 20).toLowerCase();
  if (!STATUS_FATURA_VALIDOS.has(status)) {
    throw new AppError("Status de fatura invalido.", 400, "VALIDACAO_DADOS");
  }

  return {
    status,
    motivo: validarMotivoObrigatorio(payload?.motivo, "motivo"),
  };
}
