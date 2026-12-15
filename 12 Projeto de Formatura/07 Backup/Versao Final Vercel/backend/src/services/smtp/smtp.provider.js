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

function montarUrlReset(token) {
  const baseWeb = env.resetPasswordUrl || `${env.frontendUrl || "http://localhost:5173"}/reset-password`;
  return montarUrlComToken(baseWeb, baseWeb, token);
}

function montarUrlConfirmacaoEmail(token) {
  const baseWeb = `${String(env.frontendUrl || "http://localhost:5173").replace(/\/+$/, "")}/confirmar-email`;
  return montarUrlComToken(baseWeb, baseWeb, token);
}

function resolverRemetente() {
  return String(env.smtpFrom || `Saúde e Bem-Estar <${env.smtpUser}>`).trim();
}

export async function enviarEmailRedefinicaoSenha(destino, token) {
  const urlReset = montarUrlReset(token);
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

export async function enviarEmailConfirmacaoTroca(destino, token) {
  const url = montarUrlConfirmacaoEmail(token);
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
