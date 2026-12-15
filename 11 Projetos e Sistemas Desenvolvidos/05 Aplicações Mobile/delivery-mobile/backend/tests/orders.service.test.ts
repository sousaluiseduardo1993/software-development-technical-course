import { describe, expect, it } from "vitest";
import { OrdersService } from "../src/modules/orders/orders.service";
import type { OrdersRepository } from "../src/modules/orders/orders.repository";

describe("OrdersService", () => {
  it("deve calcular subtotal corretamente", async () => {
    const repository = {
      findProductsByIds: async () => [
        {
          id: 1,
          name: "iPhone 14 Pro",
          description: "",
          priceCents: 1000,
          imageKey: "iphone-14-pro",
          featured: true,
          stock: 10,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      createOrder: async (payload: any) => ({
        id: 1,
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
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findByIdForUser: async () => ({
        id: 1,
        userId: 1,
        status: "pending",
        subtotalCents: 2000,
        totalCents: 2000,
        recipientName: "Luis",
        phone: "00000000000",
        addressLine: "Rua A, 100",
        city: null,
        state: null,
        zipCode: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        items: [],
      }),
    } as unknown as OrdersRepository;

    const service = new OrdersService(repository);
    const result = await service.createOrder(1, {
      items: [{ productId: 1, quantity: 2 }],
      delivery: {
        recipientName: "Luis",
        phone: "00000000000",
        addressLine: "Rua A, 100",
      },
    });

    expect(result?.subtotalCents).toBe(2000);
  });

  it("deve criar pedido guest com userId nulo", async () => {
    const repository = {
      findProductsByIds: async () => [
        {
          id: 7,
          name: "Headset",
          description: "",
          priceCents: 5000,
          imageKey: "sony-wh-1000xm5",
          featured: false,
          stock: 10,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      createOrder: async (payload: any) => ({
        id: 8,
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
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
      findById: async () => ({
        id: 8,
        userId: null,
        status: "pending",
        subtotalCents: 5000,
        totalCents: 5000,
        recipientName: "Visitante",
        phone: "00000000000",
        addressLine: "Rua B, 200",
        city: null,
        state: null,
        zipCode: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        items: [],
      }),
    } as unknown as OrdersRepository;

    const service = new OrdersService(repository);
    const result = await service.createOrder(null, {
      items: [{ productId: 7, quantity: 1 }],
      delivery: {
        recipientName: "Visitante",
        phone: "00000000000",
        addressLine: "Rua B, 200",
      },
    });

    expect(result.userId).toBeNull();
    expect(result.totalCents).toBe(5000);
  });
});
