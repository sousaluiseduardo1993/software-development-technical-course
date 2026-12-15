import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '../types';
import { normalizeProduct } from '../utils/normalizeProduct';

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  total: number;
  addToCart: (product: Product) => void;
  decreaseQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

type CartProviderProps = {
  children: ReactNode;
};

function sanitizeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return 1;
  }

  return Math.floor(quantity);
}

function sanitizePrice(price: number): number {
  if (!Number.isFinite(price) || price < 0) {
    return 0;
  }

  return price;
}

export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((product: Product) => {
    const normalizedProduct = normalizeProduct(product);

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product.id === normalizedProduct.id);

      if (!existingItem) {
        return [...currentItems, { product: normalizedProduct, quantity: 1 }];
      }

      return currentItems.map((item) =>
        item.product.id === normalizedProduct.id
          ? { ...item, product: normalizedProduct, quantity: sanitizeQuantity(item.quantity) + 1 }
          : item,
      );
    });
  }, []);

  const decreaseQuantity = useCallback((productId: string) => {
    const normalizedProductId = productId.trim();

    if (!normalizedProductId) {
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) => {
        if (item.product.id !== normalizedProductId) {
          return item;
        }

        const currentQuantity = sanitizeQuantity(item.quantity);

        if (currentQuantity <= 0) {
          return item;
        }

        return {
          ...item,
          quantity: Math.max(1, currentQuantity - 1),
        };
      }),
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    const normalizedProductId = productId.trim();

    if (!normalizedProductId) {
      return;
    }

    setItems((currentItems) => currentItems.filter((item) => item.product.id !== normalizedProductId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + sanitizeQuantity(item.quantity), 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      items.reduce((total, item) => {
        const quantity = sanitizeQuantity(item.quantity);
        const price = sanitizePrice(item.product.price);
        return total + price * quantity;
      }, 0),
    [items],
  );
  const total = subtotal;

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      total,
      addToCart,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, itemCount, subtotal, total, addToCart, decreaseQuantity, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
