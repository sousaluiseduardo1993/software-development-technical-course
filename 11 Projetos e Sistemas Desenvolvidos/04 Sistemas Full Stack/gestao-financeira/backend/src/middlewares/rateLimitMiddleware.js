import rateLimit from "express-rate-limit";

const authWindowMs = Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000);
const authMaxRequests = Number(process.env.AUTH_RATE_LIMIT_MAX || 20);

export const authRateLimiter = rateLimit({
  windowMs: authWindowMs,
  max: authMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Muitas tentativas. Tente novamente em alguns minutos.",
    code: "RATE_LIMIT_EXCEEDED"
  }
});
