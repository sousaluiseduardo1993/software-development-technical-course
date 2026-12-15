const CAMPOS_SENSIVEIS = [
  "authorization",
  "token",
  "token_local",
  "senha",
  "senha_atual",
  "nova_senha",
  "password",
  "db_password",
  "email_pass",
  "jwt_secret",
  "cron_secret",
  "x-job-token",
];

function ehCampoSensivel(chave = "") {
  const normalizada = String(chave || "").trim().toLowerCase();
  return CAMPOS_SENSIVEIS.some((campo) => normalizada === campo || normalizada.includes(campo));
}

function sanitizarValor(valor, chave = "") {
  if (ehCampoSensivel(chave)) return "[REDACTED]";

  if (valor instanceof Error) {
    return {
      name: valor.name,
      message: valor.message,
      code: valor.code || null,
      status: valor.status || null,
      stack: valor.stack || null,
    };
  }

  if (Array.isArray(valor)) return valor.map((item) => sanitizarValor(item, chave));
  if (!valor || typeof valor !== "object") return valor;

  const saida = {};
  for (const [campo, conteudo] of Object.entries(valor)) {
    saida[campo] = sanitizarValor(conteudo, campo);
  }
  return saida;
}

function escrever(metodo, args) {
  console[metodo](...args.map((arg) => sanitizarValor(arg)));
}

export const logger = {
  info(...args) {
    escrever("log", args);
  },
  warn(...args) {
    escrever("warn", args);
  },
  error(...args) {
    escrever("error", args);
  },
};
