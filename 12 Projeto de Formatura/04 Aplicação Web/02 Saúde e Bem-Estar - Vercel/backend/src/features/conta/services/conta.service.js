import crypto from "crypto";
import PDFDocument from "pdfkit";
import { AppError } from "#shared/errors/app-error.js";
import { hashPassword, verifyPassword } from "#shared/security/password.js";
import { parsePositiveInt } from "#shared/parsing/parse.js";
import { normalizarCanal } from "#shared/normalizers/canal.js";
import { enviarEmailConfirmacaoTroca } from "#services/smtp/smtp.provider.js";
import { emProducao, env } from "#app/config/env.js";
import {
  validarAtualizacaoPerfil,
  validarEmail,
  validarTrocaSenha,
  validarPreferencias,
} from "#features/conta/validators/conta.validators.js";
import { mapearConta } from "#features/conta/models/conta.model.js";

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function formatarMoeda(valorCentavos) {
  const valor = Number(valorCentavos || 0) / 100;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
}

function exigirBillingDemo() {
  if (env.billingMode !== "demo") {
    throw new AppError(
      "Operacoes de cobranca estao desabilitadas ate a integracao de um provedor real.",
      503,
      "BILLING_DESABILITADO"
    );
  }
}

export function criarContaService({ contaRepositorio, autenticacaoRepositorio, notificacoesPublisher }) {
  return {
    async obterConta(usuarioId, jtiAtual = "") {
      await contaRepositorio.garantirDefaultsUsuario(usuarioId);
      const conta = await contaRepositorio.buscarContaCompleta(usuarioId);
      if (!conta.usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      return mapearConta(conta, jtiAtual);
    },

    async atualizarPerfil(usuarioId, payload) {
      const entrada = validarAtualizacaoPerfil(payload || {});
      await contaRepositorio.atualizarPerfil(usuarioId, entrada);
      const conta = await contaRepositorio.buscarContaCompleta(usuarioId);
      return mapearConta(conta).perfil;
    },

    async solicitarTrocaEmail(usuarioId, payload) {
      const novoEmail = validarEmail(payload || {});
      const canal = normalizarCanal(payload?.canal, "web");

      const emUso = await contaRepositorio.buscarUsuarioPorEmail(novoEmail, usuarioId);
      if (emUso) throw new AppError("Este e-mail ja esta em uso.", 409, "EMAIL_EM_USO");

      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = hashToken(token);
      const expiraEm = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await contaRepositorio.prepararTrocaEmail(usuarioId, novoEmail, tokenHash, expiraEm);
      try {
        await enviarEmailConfirmacaoTroca(novoEmail, token, canal);
      } catch {
        await contaRepositorio.cancelarTrocaEmail(usuarioId, novoEmail, tokenHash);
        throw new AppError(
          "Nao foi possivel enviar a confirmacao de e-mail. Tente novamente.",
          503,
          "EMAIL_INDISPONIVEL"
        );
      }

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "conta.email_troca_solicitada",
        titulo: "Solicitacao de troca de e-mail",
        mensagem: `Enviamos confirmacao para ${novoEmail}.`,
        origemModulo: "conta",
        chaveDedupe: `conta:email_troca:${novoEmail}`,
      });

      return {
        email_pendente: novoEmail,
        token_local: !emProducao() && env.exposeResetToken ? token : null,
      };
    },

    async trocarSenha(usuarioId, payload, jtiAtual) {
      const { senhaAtual, novaSenha } = validarTrocaSenha(payload || {});
      const usuario = await contaRepositorio.buscarUsuarioResumo(usuarioId);
      if (!usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");

      const ok = await verifyPassword(usuario.senha_hash, senhaAtual);
      if (!ok) throw new AppError("Senha atual incorreta.", 401, "CREDENCIAIS_INVALIDAS");

      if (senhaAtual === novaSenha) {
        throw new AppError("A nova senha deve ser diferente da senha atual.", 400, "VALIDACAO_SENHA");
      }

      const hash = await hashPassword(novaSenha);
      await contaRepositorio.trocarSenhaPreservandoSessaoAtual(usuarioId, hash, jtiAtual);

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "conta.senha_trocada",
        titulo: "Senha atualizada",
        mensagem: "Sua senha foi alterada com sucesso.",
        origemModulo: "conta",
      });

      return { mensagem: "Senha alterada com sucesso." };
    },

    async listarSessoes(usuarioId, jtiAtual) {
      const sessoes = await contaRepositorio.listarSessoes(usuarioId);
      return {
        sessoes: sessoes.map((s) => ({
          id: Number(s.id),
          dispositivo: s.dispositivo || "Dispositivo",
          navegador: s.navegador || "",
          ip: s.ip || "",
          ultimo_acesso: s.ultimo_acesso || null,
          ativa: !s.revogada_em,
          atual: Boolean(jtiAtual) && String(s.jti || "") === String(jtiAtual),
        })),
      };
    },

    async limparHistoricoLogins(usuarioId) {
      const removidos = await contaRepositorio.limparHistoricoLogins(usuarioId);
      return { removidos };
    },

    async revogarSessao(usuarioId, sessaoId, jtiAtual) {
      const sessao = await contaRepositorio.buscarSessaoAtivaPorId(usuarioId, sessaoId);
      if (!sessao) throw new AppError("Sessao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");
      if (String(sessao.jti || "") === String(jtiAtual || "")) {
        throw new AppError(
          "A sessao atual deve ser encerrada pelo logout.",
          409,
          "SESSAO_ATUAL"
        );
      }
      const afetadas = await contaRepositorio.revogarSessao(usuarioId, sessaoId, "manual");
      if (!afetadas) throw new AppError("Sessao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "conta.sessao_revogada",
        titulo: "Sessao encerrada",
        mensagem: `A sessao #${sessaoId} foi encerrada.`,
        origemModulo: "conta",
        origemId: Number(sessaoId) || null,
      });

      return { revogada: true };
    },

    async revogarTodasSessoes(usuarioId, jtiAtual) {
      const total = await contaRepositorio.revogarTodasSessoesExcetoJti(usuarioId, jtiAtual, "manual_all");

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "produto",
        tipo: "conta.sessoes_revogadas",
        titulo: "Sessoes encerradas",
        mensagem: `Total de sessoes encerradas: ${total}.`,
        origemModulo: "conta",
      });

      return { revogadas: total };
    },

    async atualizarPreferenciasNotificacao(usuarioId, payload) {
      const entrada = validarPreferencias(payload || {});
      await contaRepositorio.garantirDefaultsUsuario(usuarioId);
      await contaRepositorio.atualizarPreferenciasNotificacao(usuarioId, entrada);
      return {
        canais: JSON.parse(entrada.canais_json),
        categorias: JSON.parse(entrada.categorias_json),
        frequencia: entrada.frequencia,
      };
    },

    async fazerUpgradePlano(usuarioId) {
      exigirBillingDemo();
      await contaRepositorio.atualizarPlanoComFatura(
        usuarioId,
        { nivel: "pro", status: "active" },
        {
          valor_centavos: 2990,
          moeda: "BRL",
          status: "paid",
          descricao: "SIMULACAO ACADEMICA - Upgrade para plano Pro",
        }
      );

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "cobranca",
        tipo: "conta.plano_upgrade",
        titulo: "Plano atualizado para Pro",
        mensagem: "Simulacao academica: seu plano foi atualizado sem cobranca real.",
        origemModulo: "conta",
      });

      return { nivel: "pro", status: "active", simulado: true };
    },

    async cancelarPlano(usuarioId) {
      exigirBillingDemo();
      await contaRepositorio.atualizarPlanoComFatura(
        usuarioId,
        { nivel: "free", status: "canceled" },
        {
          valor_centavos: 0,
          moeda: "BRL",
          status: "canceled",
          descricao: "SIMULACAO ACADEMICA - Cancelamento do plano",
        }
      );

      await notificacoesPublisher?.publicar({
        usuarioId,
        categoria: "cobranca",
        tipo: "conta.plano_cancelado",
        titulo: "Plano cancelado",
        mensagem: "Seu plano foi cancelado e voltou para o nivel Free.",
        origemModulo: "conta",
      });

      return { nivel: "free", status: "canceled", simulado: true };
    },

    async limparHistoricoFaturas(usuarioId) {
      exigirBillingDemo();
      const removidas = await contaRepositorio.limparHistoricoFaturas(usuarioId);
      return { removidas };
    },

    async buscarFatura(usuarioId, faturaId) {
      const id = parsePositiveInt(faturaId, { field: "id da fatura" });
      const fatura = await contaRepositorio.buscarFaturaPorId(usuarioId, id);
      if (!fatura) throw new AppError("Fatura nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");
      return fatura;
    },

    gerarPdfFatura(res, fatura, perfil = {}) {
      const doc = new PDFDocument();
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=fatura_${fatura.id}.pdf`);

      doc.pipe(res);
      doc.fontSize(20).text("Fatura Saúde e Bem-Estar", { align: "center" });
      doc.moveDown();
      doc.fontSize(12).text(`Fatura: #${fatura.id}`);
      doc.text(`Data: ${fatura.data_fatura}`);
      doc.text(`Cliente: ${perfil.nome || "Usuario"}`);
      doc.text(`E-mail: ${perfil.email || "-"}`);
      doc.text(`Status: ${fatura.status}`);
      doc.text(`Valor: ${formatarMoeda(fatura.valor_centavos)}`);
      doc.text(`Moeda: ${fatura.moeda || "BRL"}`);
      if (fatura.descricao) {
        doc.moveDown();
        doc.text(`Descricao: ${fatura.descricao}`);
      }
      doc.end();
    },

    async validarSenhaParaExcluir(usuarioId, senha) {
      const pwd = String(senha || "");
      if (!pwd) throw new AppError("Informe a senha para excluir a conta.", 400, "VALIDACAO_DADOS");

      const usuario = await contaRepositorio.buscarUsuarioResumo(usuarioId);
      if (!usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");

      const ok = await verifyPassword(usuario.senha_hash, pwd);
      if (!ok) throw new AppError("Senha incorreta.", 401, "CREDENCIAIS_INVALIDAS");
    },

    async excluirConta(usuarioId) {
      const purgeAgendadoEm = new Date(
        Date.now() + env.adminSoftDeleteRetentionDays * 24 * 60 * 60 * 1000
      );
      const resultado = await contaRepositorio.softDeleteContaPropria(
        usuarioId,
        "Solicitacao do titular da conta",
        purgeAgendadoEm
      );
      if (resultado.codigo === "ADMIN_NAO_PODE_AUTOEXCLUIR") {
        throw new AppError(
          "Administradores nao podem excluir a propria conta. Outro admin deve remover o papel primeiro.",
          403,
          "ADMIN_AUTOEXCLUSAO_NEGADA"
        );
      }
      if (resultado.codigo === "NAO_ENCONTRADO") {
        throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      }
      return { excluida: true, soft_delete: true, purge_agendado_em: purgeAgendadoEm.toISOString() };
    },
  };
}
