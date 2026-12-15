import { createHttpError } from "../utils/httpError.js";
import { verifyAuthToken } from "../utils/jwt.js";

function extractToken(headerValue) {
  if (!headerValue || typeof headerValue !== "string") {
    return null;
  }

  const [scheme, token] = headerValue.split(" ");
  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

export function requireAuth(req, res, next) {
  try {
    const token = extractToken(req.headers.authorization);
    if (!token) {
      throw createHttpError(401, "Token de autenticacao ausente.", "AUTH_TOKEN_MISSING");
    }

    const payload = verifyAuthToken(token);
    const userId = Number(payload.sub);

    if (!Number.isInteger(userId) || userId <= 0) {
      throw createHttpError(401, "Token invalido.", "AUTH_TOKEN_INVALID");
    }

    req.auth = { userId };
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return next(createHttpError(401, "Token invalido ou expirado.", "AUTH_TOKEN_INVALID"));
    }
    next(error);
  }
}
