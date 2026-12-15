import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "#app/config/env.js";

export function gerarJti() {
  return crypto.randomUUID();
}

export function assinarToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn: env.jwtExpiresIn,
    issuer: "saude-bem-estar-api",
    audience: "saude-bem-estar-web",
  });
}

export function verificarToken(token) {
  return jwt.verify(token, env.jwtSecret, {
    algorithms: ["HS256"],
    issuer: "saude-bem-estar-api",
    audience: "saude-bem-estar-web",
  });
}
