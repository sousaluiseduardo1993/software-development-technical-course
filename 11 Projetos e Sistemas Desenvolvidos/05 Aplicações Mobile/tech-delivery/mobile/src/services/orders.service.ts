import { api } from "./api";
import type { ApiDataResponse, CreateOrderInput, Order } from "../types";

export const ordersService = {
  async create(input: CreateOrderInput): Promise<Order> {
    const response = await api.post<ApiDataResponse<Order>>("/orders", input);
    return response.data.data;
  },

  async list(): Promise<Order[]> {
    const response = await api.get<ApiDataResponse<Order[]>>("/orders");
    return response.data.data;
  },

  async details(orderId: number): Promise<Order> {
    const response = await api.get<ApiDataResponse<Order>>(`/orders/${orderId}`);
    return response.data.data;
  },
};
