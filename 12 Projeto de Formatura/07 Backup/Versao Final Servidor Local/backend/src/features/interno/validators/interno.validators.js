import { AppError } from "#shared/errors/app-error.js";

function extrairBearer(authorization = "") {
  const header = String(authorization || "").trim();
  if (!header) return "";

  const [schema, ...rest] = header.split(/\s+/);
  if (String(schema || "").toLowerCase() !== "bearer") {
    throw new AppError("Cabecalho Authorization invalido. Use Bearer <token>.", 400, "VALIDACAO_DADOS");
  }

  const token = rest.join(" ").trim();
  if (!token) {
    throw new AppError("Cabecalho Authorization invalido. Token ausente.", 400, "VALIDACAO_DADOS");
  }

  return token;
}

export function extrairTokenInterno(req) {
  const bearerToken = extrairBearer(req?.headers?.authorization || "");
  const xJobToken = String(req?.headers?.["x-job-token"] || "").trim();

  if (bearerToken && xJobToken && bearerToken !== xJobToken) {
    throw new AppError("Cabecalhos de token conflitantes.", 400, "VALIDACAO_DADOS");
  }

  return bearerToken || xJobToken;
}
