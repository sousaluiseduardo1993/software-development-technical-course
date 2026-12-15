import type { NextFunction, Request, Response } from "express";
import { resolveUserFromAuthHeader } from "./auth.middleware";

export async function optionalAuthMiddleware(
  request: Request,
  _response: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromAuthHeader(request.headers.authorization);

  if (user) {
    request.user = user;
  }

  next();
}
