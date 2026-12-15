import jwt from "jsonwebtoken";
import crypto from "crypto";
import { env } from "#app/config/env.js";

export function gerarJti() {
  return crypto.randomUUID();
}

export function assinarToken(payload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function verificarToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
