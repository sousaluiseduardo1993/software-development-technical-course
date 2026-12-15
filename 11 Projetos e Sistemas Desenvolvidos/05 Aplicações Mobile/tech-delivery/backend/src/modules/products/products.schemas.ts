import { z } from "zod";

export const listProductsSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    featured: z
      .enum(["true", "false"])
      .optional()
      .transform((value) => (value ? value === "true" : undefined)),
  }),
});

export const productIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export const searchProductsSchema = z.object({
  query: z.object({
    q: z.string().min(1, "Informe o termo de busca."),
  }),
});
