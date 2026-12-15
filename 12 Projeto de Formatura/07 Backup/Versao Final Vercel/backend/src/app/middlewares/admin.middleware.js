import { AppError } from "#shared/errors/app-error.js";

function normalizarRole(role) {
  const valor = String(role || "").trim().toLowerCase();
  if (valor === "admin") return "admin";
  return "user";
}

function extrairTokenStepUp(req) {
  const tokenHeader = String(req?.headers?.["x-admin-step-up"] || "").trim();
  if (!tokenHeader) {
    throw new AppError("Confirmacao de senha administrativa obrigatoria.", 403, "STEP_UP_OBRIGATORIO");
  }
  if (tokenHeader.length < 24) {
    throw new AppError("Token de confirmacao administrativa invalido.", 403, "STEP_UP_INVALIDO");
  }
  return tokenHeader;
}

export function exigirAdmin(req, res, next) {
  try {
    const role = normalizarRole(req?.usuario?.role);
    if (role !== "admin") {
      throw new AppError("Acesso restrito a administradores.", 403, "ACESSO_NEGADO");
    }
    return next();
  } catch (erro) {
    return next(erro);
  }
}

export function criarMiddlewareStepUp({ adminService }) {
  return async (req, res, next) => {
    try {
      const token = extrairTokenStepUp(req);
      const stepUp = await adminService.validarStepUpToken(req.usuario.id, req.usuario.jti, token);
      req.adminStepUp = stepUp;
      return next();
    } catch (erro) {
      return next(erro);
    }
  };
}
