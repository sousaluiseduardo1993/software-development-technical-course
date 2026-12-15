import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthRepository } from "../modules/auth/auth.repository";
import { env } from "../config/env";
import { AppError } from "../shared/errors/AppError";
import type { JwtPayload } from "../shared/types/api";

const authRepository = new AuthRepository();

export async function resolveUserFromAuthHeader(authHeader?: string) {
  if (!authHeader) {
    return null;
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AppError("Formato do token invalido.", 401);
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    const userId = Number(payload.sub);

    if (!userId) {
      throw new AppError("Token invalido.", 401);
    }

    const user = await authRepository.findUserById(userId);
    if (!user) {
      throw new AppError("Usuario do token nao encontrado.", 401);
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Token invalido ou expirado.", 401);
  }
}

export async function authMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromAuthHeader(request.headers.authorization);

  if (!user) {
    throw new AppError("Token nao informado.", 401);
  }

  request.user = user;
  next();
}
