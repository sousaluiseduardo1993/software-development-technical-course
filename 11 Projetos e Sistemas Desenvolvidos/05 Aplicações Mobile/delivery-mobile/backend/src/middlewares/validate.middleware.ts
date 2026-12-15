import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";

export function validate(schema: z.ZodTypeAny) {
  return (request: Request, _response: Response, next: NextFunction): void => {
    schema.parse({
      body: request.body,
      query: request.query,
      params: request.params,
    });

    next();
  };
}
