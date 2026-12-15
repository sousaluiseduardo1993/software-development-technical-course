import crypto from "crypto";
import bcrypt from "bcrypt";
import { AppError } from "#shared/errors/app-error.js";
import { EMAIL_MAX_LENGTH, normalizarEmail, emailValido } from "#shared/validation/email-validation.js";
import { parseTrimmedString } from "#shared/parsing/parse.js";
import { normalizarCanal } from "#shared/normalizers/canal.js";
import { assinarToken, verificarToken, gerarJti } from "#app/config/auth.js";
import { emProducao, env } from "#app/config/env.js";
import { enviarEmailRedefinicaoSenha, enviarEmailConfirmacaoTroca } from "#services/smtp/smtp.provider.js";

function gerarHashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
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
  if (senha.length < 6 || senha.length > 72) {
    throw new AppError("A senha deve ter entre 6 e 72 caracteres.", 400, "VALIDACAO_SENHA");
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

      const senhaHash = await bcrypt.hash(senha, 10);
      const usuarioId = await autenticacaoRepositorio.criarUsuario({ nome, email, senhaHash });
      await contaRepositorio.garantirDefaultsUsuario(usuarioId);

      const usuario = await autenticacaoRepositorio.buscarUsuarioPorId(usuarioId);
      if (!usuario) throw new AppError("Falha ao carregar usuario cadastrado.", 500, "ERRO_INTERNO");

      const jti = gerarJti();
      const token = assinarToken({
        id: usuario.id,
        email: usuario.email,
        role: normalizarRole(usuario.role),
        tv: usuario.token_versao,
        jti,
      });
      const meta = extrairMetaCliente(req);

      await autenticacaoRepositorio.criarSessao(usuario.id, jti, meta);
      await autenticacaoRepositorio.registrarAuditoriaLogin(usuario.id, meta, "OK");

      return {
        token,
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

      const senhaOk = await bcrypt.compare(senha, usuario.senha_hash);
      if (!senhaOk) throw new AppError("Credenciais invalidas.", 401, "CREDENCIAIS_INVALIDAS");
      validarContaAtiva(usuario);

      await contaRepositorio.garantirDefaultsUsuario(usuario.id);

      const jti = gerarJti();
      const token = assinarToken({
        id: usuario.id,
        email: usuario.email,
        role: normalizarRole(usuario.role),
        tv: usuario.token_versao,
        jti,
      });
      const meta = extrairMetaCliente(req);

      await autenticacaoRepositorio.criarSessao(usuario.id, jti, meta);
      await autenticacaoRepositorio.registrarAuditoriaLogin(usuario.id, meta, "OK");

      return {
        token,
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
      await autenticacaoRepositorio.revogarSessaoPorJti(usuarioId, jti, "logout");
      return { mensagem: "Sessao encerrada com sucesso." };
    },

    async esqueceuSenha(payload) {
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
        return respostaNeutra;
      }

      await autenticacaoRepositorio.invalidarTokensRedefinicaoAntigos(usuario.id, tokenHash);

      if (env.exposeResetToken) {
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

      const senhaHash = await bcrypt.hash(novaSenha, 10);
      await autenticacaoRepositorio.redefinirSenhaComRotacao(registro.usuario_id, senhaHash);
      await autenticacaoRepositorio.invalidarTodosTokensRedefinicao(registro.usuario_id);
      await autenticacaoRepositorio.revogarTodasSessoes(registro.usuario_id, "redefinicao_senha");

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

      await autenticacaoRepositorio.confirmarTrocaEmail(registro.usuario_id, novoEmail, tokenHash);

      return { mensagem: "E-mail confirmado com sucesso.", email: novoEmail };
    },

    async gerarTokenConfirmacaoEmail(usuarioId, novoEmail) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = gerarHashToken(token);
      const expiraEm = new Date(Date.now() + 24 * 60 * 60 * 1000);

      await autenticacaoRepositorio.criarTokenConfirmacaoEmail(usuarioId, novoEmail, tokenHash, expiraEm);
      await enviarEmailConfirmacaoTroca(novoEmail, token);

      return env.exposeResetToken ? token : null;
    },

    verificarJwt(token) {
      return verificarToken(token);
    },
  };
}
