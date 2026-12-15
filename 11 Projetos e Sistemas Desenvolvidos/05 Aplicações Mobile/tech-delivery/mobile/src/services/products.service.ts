import { api } from "./api";
import type { ApiDataResponse, Product } from "../types";

export const productsService = {
  async list(params?: { q?: string; featured?: boolean }): Promise<Product[]> {
    const response = await api.get<ApiDataResponse<Product[]>>("/products", { params });
    return response.data.data;
  },

  async details(id: number): Promise<Product> {
    const response = await api.get<ApiDataResponse<Product>>(`/products/${id}`);
    return response.data.data;
  },

  async search(q: string): Promise<Product[]> {
    const response = await api.get<ApiDataResponse<Product[]>>("/products/search", {
      params: { q },
    });
    return response.data.data;
  },
};
