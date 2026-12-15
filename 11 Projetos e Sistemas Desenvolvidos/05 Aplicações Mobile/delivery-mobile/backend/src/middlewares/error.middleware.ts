import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../shared/errors/AppError";

export function errorMiddleware(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
): Response {
  if (error instanceof ZodError) {
    return response.status(400).json({
      message: "Dados inválidos.",
      statusCode: 400,
      details: error.flatten(),
    });
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      message: error.message,
      statusCode: error.statusCode,
      details: error.details,
    });
  }

  // eslint-disable-next-line no-console
  console.error(error);

  return response.status(500).json({
    message: "Erro interno do servidor.",
    statusCode: 500,
  });
}
