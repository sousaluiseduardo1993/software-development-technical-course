import nodemailer from "nodemailer";
import { env } from "#app/config/env.js";

let transportador = null;

function obterTransportador() {
  if (transportador) return transportador;
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    throw new Error("SMTP nao configurado. Defina EMAIL_HOST, EMAIL_USER e EMAIL_PASS.");
  }

  transportador = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });

  return transportador;
}

function normalizarCanal(canal, padrao = "web") {
  const valor = String(canal || "").trim().toLowerCase();
  if (valor === "mobile") return "mobile";
  if (valor === "web") return "web";
  return padrao;
}

function montarUrlComToken(base, fallback, token) {
  const tokenCodificado = encodeURIComponent(String(token || ""));
  const alvo = String(base || "").trim() || String(fallback || "").trim();

  if (!alvo) return "";

  if (alvo.includes("{token}")) {
    return alvo.replaceAll("{token}", tokenCodificado);
  }

  const separador = alvo.includes("?") ? "&" : "?";
  return `${alvo}${separador}token=${tokenCodificado}`;
}

function montarUrlReset(token, canal = "web") {
  const canalNormalizado = normalizarCanal(canal, "web");
  const baseWeb = env.resetPasswordUrl || `${env.appUrl || env.frontendUrl || "http://localhost:5173"}/reset-password`;
  const baseMobile = env.mobileResetPasswordUrl || "";

  return montarUrlComToken(
    canalNormalizado === "mobile" ? baseMobile : baseWeb,
    baseWeb,
    token
  );
}

function montarUrlConfirmacaoEmail(token, canal = "web") {
  const canalNormalizado = normalizarCanal(canal, "web");
  const baseWeb = `${String(env.appUrl || env.frontendUrl || "http://localhost:5173").replace(/\/+$/, "")}/confirmar-email`;
  const baseMobile = env.mobileConfirmEmailUrl || "";

  return montarUrlComToken(
    canalNormalizado === "mobile" ? baseMobile : baseWeb,
    baseWeb,
    token
  );
}

function resolverRemetente() {
  const configurado = String(env.smtpFrom || `Saúde e Bem-Estar <${env.smtpUser}>`).trim();
  return configurado.replace(/^Mundo[\s_-]*Fitness(?=\s*<)/i, "Saúde e Bem-Estar");
}

export async function enviarEmailRedefinicaoSenha(destino, token, canal = "web") {
  const urlReset = montarUrlReset(token, canal);
  const de = resolverRemetente();

  const info = await obterTransportador().sendMail({
    from: de,
    to: destino,
    subject: "Redefinição de senha - Saúde e Bem-Estar",
    text: `Use este link para redefinir sua senha: ${urlReset}`,
    html: `<p>Use este link para redefinir sua senha:</p><a href="${urlReset}">${urlReset}</a>`,
  });

  return info;
}

export async function enviarEmailConfirmacaoTroca(destino, token, canal = "web") {
  const url = montarUrlConfirmacaoEmail(token, canal);
  const de = resolverRemetente();

  const info = await obterTransportador().sendMail({
    from: de,
    to: destino,
    subject: "Confirmação de troca de e-mail - Saúde e Bem-Estar",
    text: `Confirme sua troca de e-mail acessando: ${url}`,
    html: `<p>Confirme sua troca de e-mail:</p><a href="${url}">${url}</a>`,
  });

  return info;
}
