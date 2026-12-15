import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive().max(99),
});

const deliverySchema = z.object({
  recipientName: z.string().min(2),
  phone: z.string().min(8),
  addressLine: z.string().min(5),
  city: z.string().min(2).optional(),
  state: z.string().min(2).max(2).optional(),
  zipCode: z.string().min(8).max(9).optional(),
});

export const createOrderSchema = z.object({
  body: z.object({
    items: z.array(orderItemSchema).min(1, "Adicione pelo menos um item."),
    delivery: deliverySchema,
  }),
});

export const orderIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>["body"];
