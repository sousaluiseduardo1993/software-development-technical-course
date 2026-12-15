import { AppError } from "../../shared/errors/AppError";
import type { CreateOrderInput } from "./orders.schemas";
import { OrdersRepository } from "./orders.repository";

export class OrdersService {
  constructor(private readonly ordersRepository: OrdersRepository) {}

  async createOrder(userId: number | null, input: CreateOrderInput) {
    const productIds = input.items.map((item) => item.productId);
    const products = await this.ordersRepository.findProductsByIds(productIds);

    if (products.length !== productIds.length) {
      throw new AppError("Um ou mais produtos nao foram encontrados.", 404);
    }

    const itemsPayload = input.items.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) {
        throw new AppError("Produto invalido.", 400);
      }
      if (product.stock < item.quantity) {
        throw new AppError(`Estoque insuficiente para ${product.name}.`, 409);
      }

      const lineTotalCents = product.priceCents * item.quantity;
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
        lineTotalCents,
      };
    });

    const subtotalCents = itemsPayload.reduce(
      (accumulator, item) => accumulator + item.lineTotalCents,
      0
    );

    const createdOrder = await this.ordersRepository.createOrder({
      userId,
      subtotalCents,
      totalCents: subtotalCents,
      recipientName: input.delivery.recipientName,
      phone: input.delivery.phone,
      addressLine: input.delivery.addressLine,
      city: input.delivery.city ?? null,
      state: input.delivery.state ?? null,
      zipCode: input.delivery.zipCode ?? null,
      items: itemsPayload,
    });

    const order = userId
      ? await this.ordersRepository.findByIdForUser(createdOrder.id, userId)
      : await this.ordersRepository.findById(createdOrder.id);

    if (!order) {
      throw new AppError("Nao foi possivel recuperar o pedido criado.", 500);
    }

    return order;
  }

  async listOrders(userId: number) {
    return this.ordersRepository.listByUserId(userId);
  }

  async getOrderDetails(userId: number, orderId: number) {
    const order = await this.ordersRepository.findByIdForUser(orderId, userId);
    if (!order) {
      throw new AppError("Pedido nao encontrado.", 404);
    }
    return order;
  }
}
