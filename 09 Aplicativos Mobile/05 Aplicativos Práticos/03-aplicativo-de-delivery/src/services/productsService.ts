import { mockProducts } from "./mockProducts";
import type { Product } from "../types/product";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function randomDelay(): number {
  return Math.floor(Math.random() * 301) + 600;
}

function cloneProduct(product: Product): Product {
  return { ...product };
}

export async function getProducts(): Promise<Product[]> {
  await wait(randomDelay());
  return mockProducts.map(cloneProduct);
}

export async function getProductById(id: string): Promise<Product | null> {
  await wait(randomDelay());
  const product = mockProducts.find((item) => item.id === id);
  return product ? cloneProduct(product) : null;
}
