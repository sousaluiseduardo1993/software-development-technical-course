import type { ImageSourcePropType } from 'react-native';
import type { Product } from '../types';

type ProductInput = Partial<Product> | null | undefined;

function sanitizeText(value: unknown, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmedValue = value.trim();
  return trimmedValue.length > 0 ? trimmedValue : fallback;
}

function sanitizePrice(value: unknown): number {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    return 0;
  }

  return parsedValue;
}

function sanitizeLocalImage(value: unknown): ImageSourcePropType | undefined {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'object' && value !== null) {
    return value as ImageSourcePropType;
  }

  return undefined;
}

export function normalizeProduct(product: ProductInput, fallbackId = 'unknown'): Product {
  const rawId = product?.id;
  const id = sanitizeText(rawId != null ? String(rawId) : '', fallbackId);

  return {
    id,
    name: sanitizeText(product?.name, 'Produto'),
    price: sanitizePrice(product?.price),
    image: sanitizeText(product?.image, ''),
    localImage: sanitizeLocalImage(product?.localImage),
    description: sanitizeText(product?.description, 'Sem descricao'),
  };
}

export function normalizeProducts(products: ProductInput[]): Product[] {
  return products.map((product, index) => normalizeProduct(product, `unknown-${index}`));
}
