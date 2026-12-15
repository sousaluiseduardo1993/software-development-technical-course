import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres."),
    email: z.string().email("E-mail inválido."),
    password: z
      .string()
      .min(6, "Senha deve ter no mínimo 6 caracteres.")
      .max(64, "Senha deve ter no máximo 64 caracteres."),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("E-mail inválido."),
    password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres."),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
