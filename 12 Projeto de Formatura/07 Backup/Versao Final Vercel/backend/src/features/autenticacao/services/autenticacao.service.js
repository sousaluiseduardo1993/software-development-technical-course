import crypto from "crypto";
import { AppError } from "#shared/errors/app-error.js";
import {
  hashPassword,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  passwordHashNeedsUpgrade,
  verifyPassword,
} from "#shared/security/password.js";
import { EMAIL_MAX_LENGTH, normalizarEmail, emailValido } from "#shared/validation/email-validation.js";
import { parseTrimmedString } from "#shared/parsing/parse.js";
import { normalizarCanal } from "#shared/normalizers/canal.js";
import { assinarToken, verificarToken, gerarJti } from "#app/config/auth.js";
import { emProducao, env } from "#app/config/env.js";
import { enviarEmailRedefinicaoSenha, enviarEmailConfirmacaoTroca } from "#services/smtp/smtp.provider.js";

function gerarHashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

function criarRefreshToken() {
  const token = crypto.randomBytes(48).toString("base64url");
  return { token, hash: gerarHashToken(token) };
}

function expiracaoRefresh() {
  return new Date(Date.now() + env.refreshTokenTtlDays * 24 * 60 * 60 * 1000);
}

function extrairMetaCliente(req) {
  const userAgent = String(req.headers["user-agent"] || "");
  const ip = String(req.headers["x-forwarded-for"] || req.ip || req.socket?.remoteAddress || "")
    .split(",")[0]
    .trim();

  return {
    dispositivo: /iphone/i.test(userAgent)
      ? "iPhone"
      : /android/i.test(userAgent)
        ? "Android"
        : /windows/i.test(userAgent)
          ? "Windows"
          : /mac/i.test(userAgent)
            ? "Mac"
            : "Dispositivo",
    navegador: /edg\//i.test(userAgent)
      ? "Edge"
      : /chrome\//i.test(userAgent)
        ? "Chrome"
        : /firefox\//i.test(userAgent)
          ? "Firefox"
          : /safari\//i.test(userAgent)
            ? "Safari"
            : "Desconhecido",
    ip,
    userAgent,
  };
}

function validarSenha(senha) {
  if (senha.length < PASSWORD_MIN_LENGTH || senha.length > PASSWORD_MAX_LENGTH) {
    throw new AppError(
      `A senha deve ter entre ${PASSWORD_MIN_LENGTH} e ${PASSWORD_MAX_LENGTH} caracteres.`,
      400,
      "VALIDACAO_SENHA"
    );
  }
}

function validarEmailEntrada(email) {
  if (!emailValido(email) || email.length > EMAIL_MAX_LENGTH) {
    throw new AppError("Informe um e-mail valido.", 400, "VALIDACAO_EMAIL");
  }
}

function normalizarRole(valor) {
  const role = String(valor || "user").trim().toLowerCase();
  if (role === "admin") return "admin";
  return "user";
}

function normalizarStatusConta(valor) {
  const status = String(valor || "active").trim().toLowerCase();
  if (status === "blocked") return "blocked";
  if (status === "soft_deleted") return "soft_deleted";
  return "active";
}

function validarContaAtiva(usuario) {
  const statusConta = normalizarStatusConta(usuario?.status_conta);
  if (statusConta === "blocked") {
    throw new AppError("Conta bloqueada. Contate o suporte.", 403, "CONTA_BLOQUEADA");
  }
  if (statusConta === "soft_deleted") {
    throw new AppError("Conta desativada por administracao.", 403, "CONTA_DESATIVADA");
  }
}

function mapearUsuarioAutenticado(usuario) {
  return {
    id: Number(usuario.id),
    nome: usuario.nome,
    email: usuario.email,
    role: normalizarRole(usuario.role),
    status_conta: normalizarStatusConta(usuario.status_conta),
    telefone: usuario.telefone || "",
    idioma: usuario.idioma || "pt-BR",
    fuso_horario: usuario.fuso_horario || "America/Sao_Paulo",
  };
}

function obterUsuarioDevLocal() {
  const id = Number.isInteger(Number(env.localBypassUserId)) && Number(env.localBypassUserId) > 0
    ? Number(env.localBypassUserId)
    : 1;

  return {
    id,
    nome: "Usuario Local",
    email: normalizarEmail(env.localDevEmail),
    role: "admin",
    telefone: "",
    idioma: "pt-BR",
    fuso_horario: "America/Sao_Paulo",
    token_versao: 0,
  };
}

function bypassLocalAtivo() {
  return !emProducao() && env.allowLocalAuthBypass;
}

export function criarAutenticacaoService({ autenticacaoRepositorio, contaRepositorio }) {
  return {
    async cadastrar(payload, req) {
      const nome = parseTrimmedString(payload?.nome, {
        field: "nome",
        minLength: 1,
        maxLength: 120,
      });
      const email = normalizarEmail(payload?.email);
      const senha = String(payload?.senha || "");

      if (!nome || !email || !senha) {
        throw new AppError("Preencha nome, e-mail e senha.", 400, "VALIDACAO_DADOS");
      }

      validarEmailEntrada(email);
      validarSenha(senha);

      const existente = await autenticacaoRepositorio.buscarUsuarioPorEmail(email);
      if (existente) {
        throw new AppError("E-mail ja cadastrado.", 409, "EMAIL_EM_USO");
      }

      const senhaHash = await hashPassword(senha);
      const jti = gerarJti();
      const refresh = criarRefreshToken();
      const refreshFamilyId = crypto.randomUUID();
      const meta = extrairMetaCliente(req);
      const usuario = await autenticacaoRepositorio.transacao(async (connection) => {
        const usuarioId = await autenticacaoRepositorio.criarUsuario({ nome, email, senhaHash }, connection);
        await contaRepositorio.garantirDefaultsUsuario(usuarioId, connection);
        const cadastrado = await autenticacaoRepositorio.buscarUsuarioPorId(usuarioId, connection);
        if (!cadastrado) throw new AppError("Falha ao carregar usuario cadastrado.", 500, "ERRO_INTERNO");
        await autenticacaoRepositorio.criarSessao(cadastrado.id, jti, meta, connection);
        await autenticacaoRepositorio.registrarAuditoriaLogin(cadastrado.id, meta, "OK", connection);
        await autenticacaoRepositorio.criarRefreshToken({
          usuarioId: cadastrado.id,
          sessionJti: jti,
          familyId: refreshFamilyId,
          tokenHash: refresh.hash,
          expiraEm: expiracaoRefresh(),
        }, connection);
        return cadastrado;
      });

      const token = assinarToken({
        id: usuario.id,
        email: usuario.email,
        role: normalizarRole(usuario.role),
        tv: usuario.token_versao,
        jti,
      });

      return {
        token,
        refreshToken: refresh.token,
        usuario: mapearUsuarioAutenticado(usuario),
      };
    },

    async login(payload, req) {
      const email = normalizarEmail(payload?.email);
      const senha = String(payload?.senha || "");

      if (!emailValido(email) || !senha || senha.length > 72) {
        throw new AppError("Credenciais invalidas.", 401, "CREDENCIAIS_INVALIDAS");
      }

      if (bypassLocalAtivo()) {
        const emailDev = normalizarEmail(env.localDevEmail);
        const senhaDev = String(env.localDevPassword || "");

        if (email === emailDev && senha === senhaDev) {
          const usuario = obterUsuarioDevLocal();
          const jti = gerarJti();
          const token = assinarToken({
            id: usuario.id,
            email: usuario.email,
            role: normalizarRole(usuario.role),
            tv: 0,
            jti,
          });

          return {
            token,
            usuario: mapearUsuarioAutenticado(usuario),
          };
        }
      }

      const usuario = await autenticacaoRepositorio.buscarUsuarioPorEmail(email);
      if (!usuario) throw new AppError("Credenciais invalidas.", 401, "CREDENCIAIS_INVALIDAS");

      const senhaOk = await verifyPassword(usuario.senha_hash, senha);
      if (!senhaOk) throw new AppError("Credenciais invalidas.", 401, "CREDENCIAIS_INVALIDAS");
      validarContaAtiva(usuario);
      if (passwordHashNeedsUpgrade(usuario.senha_hash)) {
        await autenticacaoRepositorio.atualizarHashSenhaSeAtual(
          usuario.id,
          usuario.senha_hash,
          await hashPassword(senha)
        );
      }

      const jti = gerarJti();
      const refresh = criarRefreshToken();
      const refreshFamilyId = crypto.randomUUID();
      const token = assinarToken({
        id: usuario.id,
        email: usuario.email,
        role: normalizarRole(usuario.role),
        tv: usuario.token_versao,
        jti,
      });
      const meta = extrairMetaCliente(req);
      await autenticacaoRepositorio.transacao(async (connection) => {
        await contaRepositorio.garantirDefaultsUsuario(usuario.id, connection);
        await autenticacaoRepositorio.criarSessao(usuario.id, jti, meta, connection);
        await autenticacaoRepositorio.registrarAuditoriaLogin(usuario.id, meta, "OK", connection);
        await autenticacaoRepositorio.criarRefreshToken({
          usuarioId: usuario.id,
          sessionJti: jti,
          familyId: refreshFamilyId,
          tokenHash: refresh.hash,
          expiraEm: expiracaoRefresh(),
        }, connection);
      });

      return {
        token,
        refreshToken: refresh.token,
        usuario: mapearUsuarioAutenticado(usuario),
      };
    },

    async eu(usuarioId) {
      if (bypassLocalAtivo()) {
        const usuarioLocal = obterUsuarioDevLocal();
        if (Number(usuarioId) === Number(usuarioLocal.id)) {
          return mapearUsuarioAutenticado(usuarioLocal);
        }
      }

      const usuario = await autenticacaoRepositorio.buscarUsuarioPorId(usuarioId);
      if (!usuario) throw new AppError("Usuario nao encontrado.", 404, "USUARIO_NAO_ENCONTRADO");
      validarContaAtiva(usuario);

      return mapearUsuarioAutenticado(usuario);
    },

    async logout(usuarioId, jti) {
      await autenticacaoRepositorio.transacao(async (connection) => {
        await autenticacaoRepositorio.revogarSessaoPorJti(usuarioId, jti, "logout", connection);
        await autenticacaoRepositorio.revogarRefreshDaSessao(usuarioId, jti, "logout", connection);
      });
      return { mensagem: "Sessao encerrada com sucesso." };
    },

    async renovarSessao(refreshToken) {
      const atual = String(refreshToken || "").trim();
      if (!atual) throw new AppError("Refresh token ausente.", 401, "REFRESH_TOKEN_INVALIDO");
      const proximo = criarRefreshToken();
      const resultado = await autenticacaoRepositorio.rotacionarRefreshToken(
        gerarHashToken(atual),
        proximo.hash,
        expiracaoRefresh()
      );
      if (resultado.status !== "rotated") {
        const codigo = resultado.status === "reused" ? "REFRESH_TOKEN_REUTILIZADO" : "REFRESH_TOKEN_INVALIDO";
        throw new AppError("Sessao expirada. Entre novamente.", 401, codigo);
      }
      const usuario = resultado.token;
      validarContaAtiva(usuario);
      const token = assinarToken({
        id: usuario.usuario_id,
        email: usuario.email,
        role: normalizarRole(usuario.role),
        tv: usuario.token_versao,
        jti: usuario.session_jti,
      });
      return {
        token,
        refreshToken: proximo.token,
        usuario: mapearUsuarioAutenticado({ ...usuario, id: usuario.usuario_id }),
      };
    },

    async esqueceuSenha(payload, options = {}) {
      const email = normalizarEmail(payload?.email);
      const canal = normalizarCanal(payload?.canal, "web");
      const respostaNeutra = { mensagem: "Se o e-mail existir, enviaremos um link de redefinicao." };

      if (!emailValido(email)) return respostaNeutra;

      const usuario = await autenticacaoRepositorio.buscarIdUsuarioPorEmail(email);
      if (!usuario) return respostaNeutra;

      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = gerarHashToken(token);
      const expiraEm = new Date(Date.now() + 60 * 60 * 1000);

      await autenticacaoRepositorio.criarTokenRedefinicao(usuario.id, tokenHash, expiraEm);

      try {
        await enviarEmailRedefinicaoSenha(email, token, canal);
      } catch {
        await autenticacaoRepositorio.removerTokenRedefinicao(tokenHash);
        if (options.revelarFalhaEnvio) {
          throw new AppError(
            "Nao foi possivel enviar o e-mail de redefinicao.",
            503,
            "EMAIL_INDISPONIVEL"
          );
        }
        return respostaNeutra;
      }

      await autenticacaoRepositorio.invalidarTokensRedefinicaoAntigos(usuario.id, tokenHash);

      if (!emProducao() && env.exposeResetToken) {
        return { ...respostaNeutra, token_local: token };
      }

      return respostaNeutra;
    },

    async redefinirSenha(payload) {
      const token = String(payload?.token || "").trim();
      const novaSenha = String(payload?.nova_senha || "");

      if (!token) {
        throw new AppError("Token e nova senha valida sao obrigatorios.", 400, "VALIDACAO_DADOS");
      }

      validarSenha(novaSenha);

      const tokenHash = gerarHashToken(token);
      const registro = await autenticacaoRepositorio.buscarTokenRedefinicaoValido(tokenHash);
      if (!registro) {
        throw new AppError("Token invalido ou expirado.", 400, "TOKEN_INVALIDO");
      }

      const senhaHash = await hashPassword(novaSenha);
      const redefinida = await autenticacaoRepositorio.redefinirSenhaCompleta(
        registro.usuario_id,
        senhaHash,
        tokenHash
      );
      if (!redefinida) {
        throw new AppError("Token invalido ou expirado.", 400, "TOKEN_INVALIDO");
      }

      return { mensagem: "Senha redefinida com sucesso." };
    },

    async confirmarTrocaEmail(payload) {
      const token = String(payload?.token || "").trim();
      if (!token) {
        throw new AppError("Token de confirmacao obrigatorio.", 400, "VALIDACAO_DADOS");
      }

      const tokenHash = gerarHashToken(token);
      const registro = await autenticacaoRepositorio.buscarTokenConfirmacaoEmailValido(tokenHash);
      if (!registro) {
        throw new AppError("Token invalido ou expirado.", 400, "TOKEN_INVALIDO");
      }

      const novoEmail = normalizarEmail(registro.novo_email);
      if (!emailValido(novoEmail)) {
        throw new AppError("E-mail pendente invalido.", 400, "VALIDACAO_EMAIL");
      }

      const uso = await autenticacaoRepositorio.buscarUsuarioPorEmail(novoEmail);
      if (uso && Number(uso.id) !== Number(registro.usuario_id)) {
        throw new AppError("Este e-mail ja esta em uso.", 409, "EMAIL_EM_USO");
      }

      const confirmado = await autenticacaoRepositorio.confirmarTrocaEmail(
        registro.usuario_id,
        novoEmail,
        tokenHash
      );
      if (!confirmado) {
        throw new AppError("Token invalido ou expirado.", 400, "TOKEN_INVALIDO");
      }

      return { mensagem: "E-mail confirmado com sucesso.", email: novoEmail };
    },

    async gerarTokenConfirmacaoEmail(usuarioId, novoEmail) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = gerarHashToken(token);
      const expiraEm = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await autenticacaoRepositorio.criarTokenConfirmacaoEmail(usuarioId, novoEmail, tokenHash, expiraEm);
      await enviarEmailConfirmacaoTroca(novoEmail, token);

      return !emProducao() && env.exposeResetToken ? token : null;
    },

    verificarJwt(token) {
      return verificarToken(token);
    },
  };
}
