import { AppError } from "#shared/errors/app-error.js";
import { emProducao, env } from "#app/config/env.js";

function parseUsuarioId(valor) {
  const numero = Number(String(valor || "").trim());
  if (!Number.isInteger(numero) || numero <= 0) return null;
  return numero;
}

function normalizarRole(valor) {
  const role = String(valor || "").trim().toLowerCase();
  if (role === "admin") return "admin";
  if (role === "user") return "user";
  return "";
}

function normalizarStatusConta(valor) {
  const status = String(valor || "active").trim().toLowerCase();
  if (status === "blocked") return "blocked";
  if (status === "soft_deleted") return "soft_deleted";
  return "active";
}

function validarContaAtiva(statusConta = "active") {
  if (statusConta === "blocked") {
    throw new AppError("Conta bloqueada. Contate o suporte.", 403, "CONTA_BLOQUEADA");
  }
  if (statusConta === "soft_deleted") {
    throw new AppError("Conta desativada por administracao.", 403, "CONTA_DESATIVADA");
  }
}

async function resolverAcessoUsuario(autenticacaoRepositorio, usuarioId, rolePayload = "") {
  const roleToken = normalizarRole(rolePayload);
  const acessoDb = await autenticacaoRepositorio.buscarAcessoUsuario(usuarioId);

  if (!acessoDb) {
    return {
      role: roleToken || "user",
      status_conta: "active",
    };
  }

  const statusConta = normalizarStatusConta(acessoDb.status_conta);
  validarContaAtiva(statusConta);

  return {
    role: roleToken || normalizarRole(acessoDb.role) || "user",
    status_conta: statusConta,
  };
}

function resolverUsuarioLocal(headerUserId) {
  const doHeader = parseUsuarioId(headerUserId);
  if (doHeader) return doHeader;

  const doAmbiente = parseUsuarioId(env.localBypassUserId);
  if (doAmbiente) return doAmbiente;

  return 1;
}

function resolverRoleUsuarioLocal(headerRole) {
  const roleHeader = normalizarRole(headerRole);
  if (roleHeader) return roleHeader;
  return "admin";
}

export function criarMiddlewareAutenticacao({ autenticacaoService, autenticacaoRepositorio }) {
  return async (req, res, next) => {
    try {
      if (!emProducao() && env.allowLocalAuthBypass) {
        const usuarioId = resolverUsuarioLocal(req.headers["x-dev-user-id"]);
        if (!usuarioId) {
          throw new AppError(
            "Bypass local ativo, mas nenhum usuario foi encontrado. Cadastre um usuario ou defina LOCAL_BYPASS_USER_ID.",
            401,
            "USUARIO_LOCAL_INDISPONIVEL"
          );
        }

        const role = resolverRoleUsuarioLocal(req.headers["x-dev-user-role"]);

        req.usuario = {
          id: usuarioId,
          jti: "local-dev-bypass",
          role,
        };

        return next();
      }

      const header = String(req.headers.authorization || "");
      if (!header.startsWith("Bearer ")) {
        throw new AppError("Token nao fornecido.", 401, "TOKEN_AUSENTE");
      }

      const token = header.slice(7).trim();
      const payload = autenticacaoService.verificarJwt(token);

      const usuarioId = Number(payload?.id);
      const jti = String(payload?.jti || "");
      const tokenVersao = Number(payload?.tv);

      if (!usuarioId || !jti || !Number.isInteger(tokenVersao) || tokenVersao < 0) {
        throw new AppError("Token invalido.", 401, "TOKEN_INVALIDO");
      }

      const versaoAtual = await autenticacaoRepositorio.obterTokenVersaoUsuario(usuarioId);
      if (versaoAtual == null) {
        throw new AppError("Usuario nao encontrado.", 401, "USUARIO_NAO_ENCONTRADO");
      }
      if (Number(versaoAtual) !== tokenVersao) {
        throw new AppError("Token revogado. Faca login novamente.", 401, "TOKEN_REVOGADO");
      }

      const acesso = await resolverAcessoUsuario(autenticacaoRepositorio, usuarioId, payload?.role);

      const sessao = await autenticacaoRepositorio.buscarSessaoAtivaPorJti(usuarioId, jti);
      if (!sessao || sessao.revogada_em) {
        throw new AppError("Sessao invalida ou revogada.", 401, "SESSAO_REVOGADA");
      }

      await autenticacaoRepositorio.atualizarUltimoAcessoSessao(usuarioId, jti);

      req.usuario = {
        id: usuarioId,
        jti,
        role: acesso.role,
        status_conta: acesso.status_conta,
      };

      next();
    } catch (erro) {
      next(erro);
    }
  };
}
