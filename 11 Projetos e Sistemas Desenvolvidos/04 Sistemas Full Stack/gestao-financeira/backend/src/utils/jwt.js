import jwt from "jsonwebtoken";
import { createHttpError } from "./httpError.js";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createHttpError(500, "JWT_SECRET nao configurado.", "JWT_SECRET_MISSING");
  }
  return secret;
}

export function signAuthToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "8h"
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}
