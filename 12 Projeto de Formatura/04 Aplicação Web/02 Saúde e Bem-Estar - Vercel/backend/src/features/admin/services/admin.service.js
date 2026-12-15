import crypto from "crypto";
import { AppError } from "#shared/errors/app-error.js";
import { verifyPassword } from "#shared/security/password.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { env } from "#app/config/env.js";
import {
  validarAjustePlano,
  validarAjusteStatusFatura,
  validarAcaoAdminComMotivo,
  validarAtualizacaoStatusConta,
  validarConfirmacaoExclusao,
  validarConviteAdmin,
  validarFiltrosAuditoriaAdmin,
  validarFiltrosUsuariosAdmin,
  validarPapel,
  validarResetSenhaAdmin,
  validarRestauracaoConta,
  validarSenhaStepUp,
  validarFaturaIdAdmin,
  validarEscopoManutencao,
  validarExecucaoManutencao,
} from "#features/admin/validators/admin.validators.js";

function normalizarRole(valor) {
  const role = String(valor || "").trim().toLowerCase();
  if (role === "admin") return "admin";
  return "user";
}

function normalizarStatusConta(valor) {
  const status = String(valor || "active").trim().toLowerCase();
  if (status === "blocked") return "blocked";
  if (status === "soft_deleted") return "soft_deleted";
  return "active";
}

function parseJsonFlex(valor, fallback) {
  if (valor == null) return fallback;
  if (typeof valor === "object") return valor;
  if (typeof valor !== "string") return fallback;

  try {
    return JSON.parse(valor);
  } catch {
    return fallback;
  }
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatarValorFatura(valorCentavos, moeda) {
  const centavos = Number(valorCentavos || 0);
  const valor = centavos / 100;

  try {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: String(moeda || "BRL").toUpperCase(),
    }).format(valor);
  } catch {
    return `R$ ${valor.toFixed(2)}`;
  }
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token || "")).digest("hex");
}

function gerarCorrelationId(req) {
  const header = String(req?.headers?.["x-request-id"] || "").trim();
  if (header) return header;
  return `admin-${crypto.randomUUID()}`;
}

function extrairMetaAdmin(req) {
  const userAgent = String(req?.headers?.["user-agent"] || "");
  const ip = String(req?.headers?.["x-forwarded-for"] || req?.ip || req?.socket?.remoteAddress || "")
    .split(",")[0]
    .trim();
  const correlationId = gerarCorrelationId(req);
  const stepUp = req?.adminStepUp || null;

  return {
    ip,
    userAgent,
    correlationId,
    stepUp: stepUp
      ? {
          id: Number(stepUp.id),
          criado_em: stepUp.criado_em || null,
          expira_em: stepUp.expira_em || null,
        }
      : null,
  };
}

function mapearUsuarioResumo(row = {}) {
  return {
    id: Number(row.id),
    nome: String(row.nome || ""),
    email: String(row.email || ""),
    role: normalizarRole(row.role),
    status_conta: normalizarStatusConta(row.status_conta),
    status_conta_motivo: String(row.status_conta_motivo || ""),
    bloqueada_em: row.bloqueada_em || null,
    soft_deleted_em: row.soft_deleted_em || null,
    purge_agendado_em: row.purge_agendado_em || null,
    criado_em: row.criado_em || null,
    plano: {
      nivel: String(row.plano_nivel || "free"),
      status: String(row.plano_status || "active"),
      ciclo: String(row.plano_ciclo || "monthly"),
    },
    sessoes_ativas: toNumber(row.sessoes_ativas),
    total_pago_centavos: toNumber(row.total_pago_centavos),
    total_pago: formatarValorFatura(row.total_pago_centavos, "BRL"),
  };
}

function mapearDetalheUsuario(usuario = {}, conta = {}) {
  const plano = conta.plano || {};
  const quota = parseJsonFlex(plano.quota_json, { habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });
  const uso = parseJsonFlex(plano.uso_json, { habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });
  const totalPagoCentavos = (conta.faturas || [])
    .filter((f) => String(f.status || "").toLowerCase() === "paid")
    .reduce((acc, f) => acc + toNumber(f.valor_centavos), 0);

  return {
    usuario: {
      id: Number(usuario.id),
      nome: String(usuario.nome || ""),
      email: String(usuario.email || ""),
      role: normalizarRole(usuario.role),
      status_conta: normalizarStatusConta(usuario.status_conta),
      status_conta_motivo: String(usuario.status_conta_motivo || ""),
      bloqueada_em: usuario.bloqueada_em || null,
      soft_deleted_em: usuario.soft_deleted_em || null,
      purge_agendado_em: usuario.purge_agendado_em || null,
      restaurada_em: usuario.restaurada_em || null,
      email_pendente: usuario.email_pendente || null,
      telefone: String(usuario.telefone || ""),
      idioma: String(usuario.idioma || "pt-BR"),
      fuso_horario: String(usuario.fuso_horario || "America/Sao_Paulo"),
      criado_em: usuario.criado_em || null,
    },
    financeiro: {
      plano: {
        nivel: String(plano.nivel || "free"),
        ciclo: String(plano.ciclo || "monthly"),
        status: String(plano.status || "active"),
        fim_teste: plano.fim_teste || null,
        quota,
        uso,
      },
      metodo_pagamento:
        conta.cobrancaPerfil?.metodo_pagamento_mascara != null
          ? {
              mascara: String(conta.cobrancaPerfil.metodo_pagamento_mascara),
            }
          : null,
      total_pago_centavos: totalPagoCentavos,
      total_pago: formatarValorFatura(totalPagoCentavos, "BRL"),
      faturas: (conta.faturas || []).map((f) => ({
        id: Number(f.id),
        usuario_id: Number(f.usuario_id),
        data_fatura: f.data_fatura || null,
        valor_centavos: toNumber(f.valor_centavos),
        valor: formatarValorFatura(f.valor_centavos, f.moeda),
        moeda: String(f.moeda || "BRL"),
        status: String(f.status || "pending"),
        descricao: String(f.descricao || ""),
      })),
    },
    seguranca: {
      sessoes: (conta.sessoes || []).map((s) => ({
        id: Number(s.id),
        dispositivo: String(s.dispositivo || "Dispositivo"),
        navegador: String(s.navegador || ""),
        ip: String(s.ip || ""),
        user_agent: String(s.user_agent || ""),
        ultimo_acesso: s.ultimo_acesso || null,
        revogada_em: s.revogada_em || null,
        ativa: !s.revogada_em,
        motivo_revogacao: String(s.motivo_revogacao || ""),
      })),
      auditoria_login: (conta.auditoria || []).map((a) => ({
        id: Number(a.id),
        dispositivo: String(a.dispositivo || "Dispositivo"),
        navegador: String(a.navegador || ""),
        ip: String(a.ip || ""),
        localizacao: String(a.localizacao || ""),
        status: String(a.status || "OK"),
        data_login: a.data_login || null,
      })),
    },
  };
}

function parseAuditoriaDetalhes(valor) {
  return parseJsonFlex(valor, {});
}

function mapearAuditoriaRow(row = {}) {
  return {
    id: Number(row.id),
    acao: String(row.acao || ""),
    status: String(row.status || "SUCESSO"),
    ip: String(row.ip || ""),
    user_agent: String(row.user_agent || ""),
    criado_em: row.criado_em || null,
    admin: row.admin_id
      ? { id: Number(row.admin_id), nome: String(row.admin_nome || ""), email: String(row.admin_email || "") }
      : null,
    alvo: row.alvo_id
      ? { id: Number(row.alvo_id), nome: String(row.alvo_nome || ""), email: String(row.alvo_email || "") }
      : null,
    detalhes: parseAuditoriaDetalhes(row.detalhes_json),
  };
}

function csvEscape(valor) {
  const texto = String(valor == null ? "" : valor);
  if (!/[",\n]/.test(texto)) return texto;
  return `"${texto.replace(/"/g, '""')}"`;
}

function obterStepUpObrigatorio(req) {
  if (!req?.adminStepUp) {
    throw new AppError("Confirmacao de senha administrativa obrigatoria.", 403, "STEP_UP_OBRIGATORIO");
  }
  return req.adminStepUp;
}

async function auditarAcaoAdmin(adminRepositorio, dados = {}) {
  await adminRepositorio.registrarAuditoriaAdmin({
    admin_usuario_id: dados.admin_usuario_id,
    alvo_usuario_id: dados.alvo_usuario_id || null,
    acao: dados.acao,
    status: dados.status || "SUCESSO",
    ip: dados.ip || null,
    user_agent: dados.user_agent || null,
    detalhes: {
      correlation_id: dados.correlation_id || null,
      step_up: dados.step_up || null,
      ...dados.detalhes,
    },
  });
}

function garantirAdminNaoAutoAlvo(adminUsuarioId, alvoUsuarioId, codigo = "OPERACAO_NAO_PERMITIDA") {
  if (Number(adminUsuarioId) === Number(alvoUsuarioId)) {
    throw new AppError("Nao e permitido executar esta acao na propria conta.", 400, codigo);
  }
}

function garantirContaNaoSoftDeleted(alvo) {
  if (normalizarStatusConta(alvo?.status_conta) === "soft_deleted") {
    throw new AppError("Conta em soft delete. Use restauracao antes desta acao.", 400, "CONTA_SOFT_DELETE");
  }
}

function validarResultadoProtegido(resultado = {}) {
  if (resultado.codigo === "OK") return;
  if (resultado.codigo === "ULTIMO_ADMIN") {
    throw new AppError("Nao e permitido alterar o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
  }
  if (resultado.codigo === "AUTO_ALTERACAO") {
    throw new AppError("Nao e permitido executar esta acao na propria conta.", 400, "OPERACAO_NAO_PERMITIDA");
  }
  if (resultado.codigo === "NAO_ENCONTRADO") {
    throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
  }
}

export function criarAdminService({ adminRepositorio, autenticacaoService }) {
  async function executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req, acaoForcada = "") {
    obterStepUpObrigatorio(req);
    const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
    if (!alvo) throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");

    const entrada = validarExecucaoManutencao(payload || {}, alvo.email, acaoForcada);
    const meta = extrairMetaAdmin(req);
    const resultado = await adminRepositorio.transacao(async (tx) => {
      const previa = await tx.contarManutencaoUsuario(alvoUsuarioId, entrada);
      if (Number(previa.total) !== Number(entrada.total_esperado)) {
        throw new AppError(
          "A quantidade de registros mudou. Execute a pre-visualizacao novamente.",
          409,
          "PREFLIGHT_DESATUALIZADO"
        );
      }

      const executado = await tx.executarManutencaoUsuario(alvoUsuarioId, entrada);
      if (Number(executado.total) !== Number(entrada.total_esperado)) {
        throw new AppError(
          "Os dados mudaram durante a manutencao. Nenhuma alteracao foi aplicada.",
          409,
          "PREFLIGHT_DESATUALIZADO"
        );
      }

      await auditarAcaoAdmin(tx, {
        admin_usuario_id: adminUsuarioId,
        alvo_usuario_id: alvoUsuarioId,
        acao: `admin.manutencao.${entrada.acao}`,
        status: "SUCESSO",
        ip: meta.ip,
        user_agent: meta.userAgent,
        correlation_id: meta.correlationId,
        step_up: meta.stepUp,
        detalhes: {
          motivo: entrada.motivo,
          modulo: entrada.modulo || null,
          de: entrada.de || null,
          ate: entrada.ate || null,
          total_afetado: executado.total,
          detalhamento: executado.detalhes,
        },
      });
      return executado;
    });
    return {
      sucesso: true,
      mensagem: "Manutencao executada com sucesso.",
      total_afetado: resultado.total,
      detalhes: resultado.detalhes,
    };
  }

  return {
    async obterResumo() {
      const resumo = await adminRepositorio.obterResumo();
      const alertas = [];
      if (toNumber(resumo.total_bloqueados)) {
        alertas.push({ tipo: "contas_bloqueadas", severidade: "warning", titulo: "Contas bloqueadas", mensagem: "Existem contas que precisam de revisao.", total: toNumber(resumo.total_bloqueados) });
      }
      if ((resumo.soft_deleted_proximos_purge || []).length) {
        alertas.push({ tipo: "purge_proximo", severidade: "error", titulo: "Purge proximo", mensagem: "Contas em soft delete estao proximas da remocao.", total: resumo.soft_deleted_proximos_purge.length });
      }
      if ((resumo.usuarios_muitas_sessoes || []).length) {
        alertas.push({ tipo: "muitas_sessoes", severidade: "warning", titulo: "Muitas sessoes", mensagem: "Usuarios possuem cinco ou mais sessoes ativas.", total: resumo.usuarios_muitas_sessoes.length });
      }
      if ((resumo.faturas_pendentes || []).length) {
        alertas.push({ tipo: "faturas_pendentes", severidade: "warning", titulo: "Faturas pendentes", mensagem: "Existem cobrancas aguardando regularizacao.", total: resumo.faturas_pendentes.length });
      }
      return {
        ...resumo,
        alertas,
        auditoria_recente: (resumo.auditoria_recente || []).map(mapearAuditoriaRow),
      };
    },

    async listarUsuarios(query = {}) {
      const filtros = validarFiltrosUsuariosAdmin(query || {});
      const paginacao = paginacaoDaQuery(query || {}, 25, 200);
      const dados = await adminRepositorio.listarUsuarios(filtros, paginacao);

      return {
        total: dados.total,
        pagina: paginacao.pagina,
        limite: paginacao.limite,
        total_paginas: paginacao.limite ? Math.ceil(dados.total / paginacao.limite) : 1,
        items: (dados.rows || []).map(mapearUsuarioResumo),
      };
    },

    async obterUsuarioDetalhe(usuarioId) {
      const usuario = await adminRepositorio.buscarUsuarioPorId(usuarioId);
      if (!usuario) {
        throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      const conta = await adminRepositorio.buscarDetalhesContaUsuario(usuarioId);
      return mapearDetalheUsuario(usuario, conta);
    },

    async obterDiagnosticoUsuario(usuarioId) {
      const usuario = await adminRepositorio.buscarUsuarioPorId(usuarioId);
      if (!usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      const dados = await adminRepositorio.obterDiagnosticoUsuario(usuarioId);
      const porStatus = {};
      for (const row of dados.faturas || []) porStatus[String(row.status || "pending")] = toNumber(row.total);
      const alertas = [];
      const quota = parseJsonFlex(dados.plano?.quota_json, {});
      const uso = parseJsonFlex(dados.plano?.uso_json, {});
      const quotaTotal = Object.values(quota).reduce((sum, value) => sum + toNumber(value), 0);
      const usoTotal = Object.values(uso).reduce((sum, value) => sum + toNumber(value), 0);
      const percentualUso = quotaTotal > 0 ? Math.round((usoTotal / quotaTotal) * 100) : 0;
      if (toNumber(dados.sessoes?.ativas) >= 5) alertas.push({ tipo: "muitas_sessoes", severidade: "warning", mensagem: "Usuario possui cinco ou mais sessoes ativas." });
      if (toNumber(porStatus.pending) > 0) alertas.push({ tipo: "faturas_pendentes", severidade: "warning", mensagem: "Usuario possui faturas pendentes." });
      if (usuario.purge_agendado_em) alertas.push({ tipo: "purge_agendado", severidade: "error", mensagem: "Conta possui purge agendado." });
      if (percentualUso >= 80) alertas.push({ tipo: "quota_alta", severidade: "warning", mensagem: `Uso agregado da quota em ${percentualUso}%.` });
      return {
        notificacoes: { total: toNumber(dados.notificacoes?.total), lidas: toNumber(dados.notificacoes?.lidas), nao_lidas: toNumber(dados.notificacoes?.nao_lidas) },
        sessoes: { ativas: toNumber(dados.sessoes?.ativas), revogadas: toNumber(dados.sessoes?.revogadas) },
        logins: { total: toNumber(dados.logins?.total) },
        faturas: { total: Object.values(porStatus).reduce((sum, value) => sum + value, 0), por_status: porStatus },
        habitos: { ativos: toNumber(dados.habitos?.ativos), inativos: toNumber(dados.habitos?.inativos) },
        treinos: { total: toNumber(dados.treinos?.total) },
        refeicoes: { total: toNumber(dados.refeicoes?.total) },
        agenda: { futuros: toNumber(dados.agenda?.futuros), passados: toNumber(dados.agenda?.passados) },
        hidratacao: { dias: toNumber(dados.hidratacaoDias?.total), registros: toNumber(dados.hidratacaoLogs?.total) },
        alertas,
        auditoria_recente: (dados.auditoria || []).map(mapearAuditoriaRow),
      };
    },

    async confirmarSenhaStepUp(adminUsuarioId, adminJti, payload = {}, req) {
      const entrada = validarSenhaStepUp(payload || {});
      const admin = await adminRepositorio.buscarUsuarioCredenciaisPorId(adminUsuarioId);
      if (!admin) {
        throw new AppError("Administrador nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }
      if (normalizarRole(admin.role) !== "admin") {
        throw new AppError("Acesso restrito a administradores.", 403, "ACESSO_NEGADO");
      }
      if (normalizarStatusConta(admin.status_conta) !== "active") {
        throw new AppError("Conta administrativa inativa para step-up.", 403, "CONTA_INATIVA");
      }

      const senhaOk = await verifyPassword(String(admin.senha_hash || ""), entrada.senha);
      if (!senhaOk) {
        throw new AppError("Senha de confirmacao invalida.", 401, "CREDENCIAIS_INVALIDAS");
      }
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(token);
      const expiraEm = new Date(Date.now() + env.adminStepUpTtlMinutes * 60 * 1000);

      await adminRepositorio.criarTokenStepUp({
        admin_usuario_id: adminUsuarioId,
        admin_jti: adminJti,
        token_hash: tokenHash,
        expira_em: expiraEm,
      });

      const meta = extrairMetaAdmin(req);
      await auditarAcaoAdmin(adminRepositorio, {
        admin_usuario_id: adminUsuarioId,
        acao: "admin.step_up.confirmado",
        status: "SUCESSO",
        ip: meta.ip,
        user_agent: meta.userAgent,
        correlation_id: meta.correlationId,
        detalhes: {
          ttl_minutos: env.adminStepUpTtlMinutes,
        },
      });

      return {
        step_up_token: token,
        expira_em: expiraEm.toISOString(),
      };
    },

    async validarStepUpToken(adminUsuarioId, adminJti, token) {
      const tokenHash = hashToken(token);
      const registro = await adminRepositorio.buscarTokenStepUp(tokenHash);

      if (!registro || registro.revogado_em) {
        throw new AppError("Token de confirmacao administrativa invalido.", 403, "STEP_UP_INVALIDO");
      }

      if (Number(registro.admin_usuario_id) !== Number(adminUsuarioId)) {
        throw new AppError("Token de confirmacao administrativa invalido.", 403, "STEP_UP_INVALIDO");
      }

      if (String(registro.admin_jti || "") !== String(adminJti || "")) {
        throw new AppError("Token de confirmacao administrativa invalido.", 403, "STEP_UP_REUTILIZACAO_INVALIDA");
      }

      const expiraEm = new Date(registro.expira_em);
      if (Number.isNaN(expiraEm.getTime()) || expiraEm <= new Date()) {
        await adminRepositorio.revogarTokenStepUp(tokenHash).catch(() => undefined);
        throw new AppError("Token de confirmacao administrativa expirado.", 403, "STEP_UP_EXPIRADO");
      }

      return {
        id: Number(registro.id),
        criado_em: registro.criado_em || null,
        expira_em: registro.expira_em || null,
      };
    },

    async atualizarPapel(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarPapel(payload || {});
      const papel = entrada.papel;
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      garantirContaNaoSoftDeleted(alvo);

      const papelAtual = normalizarRole(alvo.role);
      if (papelAtual === papel) {
        return {
          mensagem: "Papel ja configurado.",
          usuario: {
            id: Number(alvo.id),
            nome: String(alvo.nome || ""),
            email: String(alvo.email || ""),
            role: papelAtual,
          },
        };
      }

      if (Number(adminUsuarioId) === Number(alvoUsuarioId) && papelAtual === "admin" && papel === "user") {
        throw new AppError("Nao e permitido remover o proprio papel de administrador.", 400, "OPERACAO_NAO_PERMITIDA");
      }

      if (papelAtual === "admin" && papel === "user" && normalizarStatusConta(alvo.status_conta) === "active") {
        const totalAdminsAtivos = await adminRepositorio.contarAdminsAtivos(alvoUsuarioId);
        if (totalAdminsAtivos <= 0) {
          throw new AppError("Nao e permitido remover o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
        }
      }

      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        validarResultadoProtegido(
          await tx.atualizarPapelUsuarioProtegido(adminUsuarioId, alvoUsuarioId, papel)
        );
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.papel_atualizado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: { de: papelAtual, para: papel, motivo: entrada.motivo },
        });
      });

      return {
        mensagem: "Papel atualizado com sucesso.",
        usuario: {
          id: Number(alvo.id),
          nome: String(alvo.nome || ""),
          email: String(alvo.email || ""),
          role: papel,
        },
      };
    },

    async atualizarStatusConta(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarAtualizacaoStatusConta(payload || {});
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      const statusAtual = normalizarStatusConta(alvo.status_conta);
      if (statusAtual === "soft_deleted") {
        throw new AppError("Conta em soft delete. Use restauracao.", 400, "CONTA_SOFT_DELETE");
      }

      if (statusAtual === entrada.status) {
        return {
          mensagem: "Status da conta ja configurado.",
          usuario: {
            id: Number(alvo.id),
            status_conta: statusAtual,
          },
        };
      }

      if (entrada.status === "blocked") {
        garantirAdminNaoAutoAlvo(adminUsuarioId, alvoUsuarioId, "OPERACAO_NAO_PERMITIDA");
      }

      if (
        normalizarRole(alvo.role) === "admin" &&
        statusAtual === "active" &&
        entrada.status === "blocked"
      ) {
        const totalAdminsAtivos = await adminRepositorio.contarAdminsAtivos(alvoUsuarioId);
        if (totalAdminsAtivos <= 0) {
          throw new AppError("Nao e permitido bloquear o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
        }
      }

      const agora = new Date();
      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        validarResultadoProtegido(await tx.atualizarStatusContaUsuarioProtegido(adminUsuarioId, alvoUsuarioId, {
          status_conta: entrada.status,
          status_conta_motivo: entrada.motivo,
          bloqueada_em: entrada.status === "blocked" ? agora : null,
          soft_deleted_em: null,
          purge_agendado_em: null,
          restaurada_em: entrada.status === "active" ? agora : null,
        }));
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.status_conta_atualizado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: { de: statusAtual, para: entrada.status, motivo: entrada.motivo },
        });
      });

      return {
        mensagem: "Status da conta atualizado com sucesso.",
        usuario: {
          id: Number(alvo.id),
          status_conta: entrada.status,
          status_conta_motivo: entrada.motivo,
          bloqueada_em: entrada.status === "blocked" ? agora.toISOString() : null,
        },
      };
    },

    async revogarTodasSessoes(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarAcaoAdminComMotivo(payload || {});
      garantirAdminNaoAutoAlvo(adminUsuarioId, alvoUsuarioId, "OPERACAO_NAO_PERMITIDA");
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      garantirContaNaoSoftDeleted(alvo);

      const meta = extrairMetaAdmin(req);
      const revogadas = await adminRepositorio.transacao(async (tx) => {
        const total = await tx.revogarSessoesUsuario(alvoUsuarioId, "admin_revogacao_manual");
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.sessoes_revogadas",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: { total_revogadas: total, motivo: entrada.motivo },
        });
        return total;
      });

      return {
        mensagem: "Sessoes do usuario revogadas com sucesso.",
        total_revogadas: revogadas,
      };
    },

    async excluirUsuario(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      garantirAdminNaoAutoAlvo(adminUsuarioId, alvoUsuarioId, "OPERACAO_NAO_PERMITIDA");

      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      const statusConta = normalizarStatusConta(alvo.status_conta);
      if (statusConta === "soft_deleted") {
        return {
          mensagem: "Usuario ja esta em soft delete.",
          usuario: {
            id: Number(alvo.id),
            status_conta: "soft_deleted",
            purge_agendado_em: alvo.purge_agendado_em || null,
          },
        };
      }

      const confirmacao = validarConfirmacaoExclusao(payload || {}, alvo.email);

      if (normalizarRole(alvo.role) === "admin" && statusConta === "active") {
        const totalAdminsAtivos = await adminRepositorio.contarAdminsAtivos(alvoUsuarioId);
        if (totalAdminsAtivos <= 0) {
          throw new AppError("Nao e permitido remover o ultimo administrador ativo.", 400, "ULTIMO_ADMIN");
        }
      }

      const agora = new Date();
      const purgeAgendado = new Date(
        agora.getTime() + env.adminSoftDeleteRetentionDays * 24 * 60 * 60 * 1000
      );

      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        validarResultadoProtegido(await tx.softDeleteUsuarioProtegido(adminUsuarioId, alvoUsuarioId, {
          motivo: confirmacao.motivo,
          soft_deleted_em: agora,
          purge_agendado_em: purgeAgendado,
        }));
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.soft_delete",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: {
            email_alvo: alvo.email,
            confirmacao: "dupla",
            motivo: confirmacao.motivo,
            retencao_dias: env.adminSoftDeleteRetentionDays,
            purge_agendado_em: purgeAgendado.toISOString(),
          },
        });
      });

      return {
        mensagem: "Usuario movido para soft delete com sucesso.",
        usuario: {
          id: Number(alvo.id),
          status_conta: "soft_deleted",
          soft_deleted_em: agora.toISOString(),
          purge_agendado_em: purgeAgendado.toISOString(),
        },
      };
    },

    async restaurarUsuario(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarRestauracaoConta(payload || {});
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      const statusConta = normalizarStatusConta(alvo.status_conta);
      if (statusConta !== "soft_deleted") {
        throw new AppError("Apenas contas em soft delete podem ser restauradas.", 400, "OPERACAO_NAO_PERMITIDA");
      }

      const purgeAgendado = alvo.purge_agendado_em ? new Date(alvo.purge_agendado_em) : null;
      if (purgeAgendado && purgeAgendado <= new Date()) {
        throw new AppError("Janela de restauracao expirada para este usuario.", 400, "JANELA_RESTAURACAO_EXPIRADA");
      }

      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        await tx.restaurarContaUsuario(alvoUsuarioId, { motivo: entrada.motivo });
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.restaurado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: { motivo: entrada.motivo },
        });
      });

      return {
        mensagem: "Conta restaurada com sucesso.",
        usuario: {
          id: Number(alvo.id),
          status_conta: "active",
        },
      };
    },

    async resetarSenhaUsuario(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarResetSenhaAdmin(payload || {});
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      garantirContaNaoSoftDeleted(alvo);

      await autenticacaoService.esqueceuSenha({
        email: alvo.email,
        canal: entrada.canal,
      }, { revelarFalhaEnvio: true });

      const meta = extrairMetaAdmin(req);
      await auditarAcaoAdmin(adminRepositorio, {
        admin_usuario_id: adminUsuarioId,
        alvo_usuario_id: alvoUsuarioId,
        acao: "admin.usuario.reset_senha_disparado",
        status: "SUCESSO",
        ip: meta.ip,
        user_agent: meta.userAgent,
        correlation_id: meta.correlationId,
        step_up: meta.stepUp,
        detalhes: {
          motivo: entrada.motivo,
          canal: entrada.canal,
        },
      });

      return {
        mensagem: "Fluxo de redefinicao de senha disparado para o usuario.",
      };
    },

    async convidarAdministrador(adminUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarConviteAdmin(payload || {});
      const email = entrada.email;
      const alvo = await adminRepositorio.buscarUsuarioPorEmail(email);
      if (!alvo) {
        throw new AppError("Usuario nao encontrado para convite.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      const statusConta = normalizarStatusConta(alvo.status_conta);
      if (statusConta === "soft_deleted") {
        throw new AppError("Nao e possivel promover usuario em soft delete.", 400, "CONTA_SOFT_DELETE");
      }

      const papelAtual = normalizarRole(alvo.role);
      if (papelAtual === "admin") {
        throw new AppError("Usuario ja possui papel de administrador.", 409, "USUARIO_JA_ADMIN");
      }
      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        await tx.atualizarPapelUsuario(alvo.id, "admin");
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvo.id,
          acao: "admin.administrador.convidado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          detalhes: {
            email,
            papel_anterior: papelAtual,
            papel_atual: "admin",
            motivo: entrada.motivo,
          },
        });
      });

      return {
        mensagem: "Administrador promovido com sucesso.",
        usuario: {
          id: Number(alvo.id),
          nome: String(alvo.nome || ""),
          email: String(alvo.email || ""),
          role: "admin",
        },
      };
    },

    async atualizarPlanoUsuario(adminUsuarioId, alvoUsuarioId, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarAjustePlano(payload || {});
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) {
        throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }

      garantirContaNaoSoftDeleted(alvo);

      const meta = extrairMetaAdmin(req);
      await adminRepositorio.transacao(async (tx) => {
        await tx.garantirPlanoUsuario(alvoUsuarioId, entrada);
        const planoAnterior = await tx.buscarPlanoUsuario(alvoUsuarioId);
        await tx.atualizarPlanoUsuario(alvoUsuarioId, entrada);
        const planoAtual = await tx.buscarPlanoUsuario(alvoUsuarioId);
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: alvoUsuarioId,
          acao: "admin.usuario.plano_atualizado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: { motivo: entrada.motivo, antes: planoAnterior, depois: planoAtual },
        });
      });

      return {
        mensagem: "Plano do usuario atualizado com sucesso.",
        plano: {
          nivel: entrada.nivel,
          ciclo: entrada.ciclo,
          status: entrada.status,
        },
      };
    },

    async atualizarStatusFatura(adminUsuarioId, faturaIdRaw, payload = {}, req) {
      obterStepUpObrigatorio(req);
      const entrada = validarAjusteStatusFatura(payload || {});
      const faturaId = validarFaturaIdAdmin(faturaIdRaw);
      const fatura = await adminRepositorio.buscarFaturaPorIdGlobal(faturaId);
      if (!fatura) {
        throw new AppError("Fatura nao encontrada.", 404, "FATURA_NAO_ENCONTRADA");
      }

      const statusAnterior = String(fatura.status || "").toLowerCase();
      if (statusAnterior === entrada.status) {
        return {
          mensagem: "Status da fatura ja configurado.",
          fatura: {
            id: Number(fatura.id),
            status: statusAnterior,
          },
        };
      }

      const meta = extrairMetaAdmin(req);
      const atualizada = await adminRepositorio.transacao(async (tx) => {
        await tx.atualizarStatusFatura(faturaId, entrada.status);
        const row = await tx.buscarFaturaPorIdGlobal(faturaId);
        await auditarAcaoAdmin(tx, {
          admin_usuario_id: adminUsuarioId,
          alvo_usuario_id: Number(fatura.usuario_id),
          acao: "admin.fatura.status_atualizado",
          status: "SUCESSO",
          ip: meta.ip,
          user_agent: meta.userAgent,
          correlation_id: meta.correlationId,
          step_up: meta.stepUp,
          detalhes: {
            motivo: entrada.motivo,
            de: statusAnterior,
            para: entrada.status,
            fatura_id: Number(fatura.id),
          },
        });
        return row;
      });

      return {
        mensagem: "Status da fatura atualizado com sucesso.",
        fatura: {
          id: Number(atualizada.id),
          usuario_id: Number(atualizada.usuario_id),
          status: String(atualizada.status || "pending"),
          data_fatura: atualizada.data_fatura || null,
        },
      };
    },

    async listarAuditoria(query = {}) {
      const filtros = validarFiltrosAuditoriaAdmin(query || {});
      const paginacao = paginacaoDaQuery(query || {}, 25, 200);
      const dados = await adminRepositorio.listarAuditoria(paginacao, filtros);

      return {
        total: dados.total,
        pagina: paginacao.pagina,
        limite: paginacao.limite,
        total_paginas: paginacao.limite ? Math.ceil(dados.total / paginacao.limite) : 1,
        items: (dados.rows || []).map(mapearAuditoriaRow),
      };
    },

    async preflightManutencao(alvoUsuarioId, payload = {}) {
      const alvo = await adminRepositorio.buscarUsuarioPorId(alvoUsuarioId);
      if (!alvo) throw new AppError("Usuario alvo nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      const escopo = validarEscopoManutencao(payload || {});
      const previa = await adminRepositorio.contarManutencaoUsuario(alvoUsuarioId, escopo);
      const destrutiva = !["notificacoes_marcar_lidas", "habitos_desativar"].includes(escopo.acao);
      return {
        acao: escopo.acao,
        total_afetado: previa.total,
        detalhes: previa.detalhes,
        destrutiva,
        confirmacao_exigida: destrutiva,
      };
    },

    marcarNotificacoesLidas(adminUsuarioId, alvoUsuarioId, payload, req) {
      return executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req, "notificacoes_marcar_lidas");
    },

    excluirNotificacoesLidas(adminUsuarioId, alvoUsuarioId, payload, req) {
      return executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req, "notificacoes_excluir_lidas");
    },

    excluirHistoricoLogins(adminUsuarioId, alvoUsuarioId, payload, req) {
      return executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req, "logins_excluir");
    },

    excluirSessoesRevogadas(adminUsuarioId, alvoUsuarioId, payload, req) {
      return executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req, "sessoes_excluir_revogadas");
    },

    limparDadosUsuario(adminUsuarioId, alvoUsuarioId, payload, req) {
      return executarManutencao(adminUsuarioId, alvoUsuarioId, payload, req);
    },

    async exportarAuditoriaCsv(query = {}) {
      const filtros = validarFiltrosAuditoriaAdmin(query || {});
      const dados = await adminRepositorio.listarAuditoria({ usarPaginacao: false }, filtros);
      const linhas = [
        [
          "id",
          "criado_em",
          "acao",
          "status",
          "admin_id",
          "admin_email",
          "alvo_id",
          "alvo_email",
          "ip",
          "correlation_id",
          "detalhes_json",
        ],
      ];

      for (const row of dados.rows || []) {
        const detalhes = parseAuditoriaDetalhes(row.detalhes_json);
        linhas.push([
          String(row.id || ""),
          String(row.criado_em || ""),
          String(row.acao || ""),
          String(row.status || ""),
          String(row.admin_id || ""),
          String(row.admin_email || ""),
          String(row.alvo_id || ""),
          String(row.alvo_email || ""),
          String(row.ip || ""),
          String(detalhes?.correlation_id || ""),
          JSON.stringify(detalhes || {}),
        ]);
      }

      const conteudo = linhas.map((cols) => cols.map(csvEscape).join(",")).join("\n");
      return {
        filename: `auditoria_admin_${new Date().toISOString().slice(0, 10)}.csv`,
        contentType: "text/csv; charset=utf-8",
        content: conteudo,
      };
    },

    async purgarUsuariosSoftDeleted() {
      const removidos = await adminRepositorio.purgarUsuariosSoftDeleted();
      return {
        removidos,
      };
    },
  };
}
