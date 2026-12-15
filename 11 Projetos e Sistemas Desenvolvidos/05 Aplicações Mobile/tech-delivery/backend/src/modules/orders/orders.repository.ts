import type { Order, Prisma, Product } from "@prisma/client";
import { prisma } from "../../database/prisma";

type CreateOrderPayload = {
  userId: number | null;
  subtotalCents: number;
  totalCents: number;
  recipientName: string;
  phone: string;
  addressLine: string;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  items: Array<{
    productId: number;
    quantity: number;
    unitPriceCents: number;
    lineTotalCents: number;
  }>;
};

export class OrdersRepository {
  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const order = await tx.order.create({
        data: {
          userId: payload.userId,
          status: "pending",
          subtotalCents: payload.subtotalCents,
          totalCents: payload.totalCents,
          recipientName: payload.recipientName,
          phone: payload.phone,
          addressLine: payload.addressLine,
          city: payload.city ?? null,
          state: payload.state ?? null,
          zipCode: payload.zipCode ?? null,
        },
      });

      await tx.orderItem.createMany({
        data: payload.items.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          lineTotalCents: item.lineTotalCents,
        })),
      });

      for (const item of payload.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      return order;
    });
  }

  findProductsByIds(productIds: number[]): Promise<Product[]> {
    return prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
    });
  }

  listByUserId(userId: number) {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  findById(orderId: number) {
    return prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  findByIdForUser(orderId: number, userId: number) {
    return prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }
}
