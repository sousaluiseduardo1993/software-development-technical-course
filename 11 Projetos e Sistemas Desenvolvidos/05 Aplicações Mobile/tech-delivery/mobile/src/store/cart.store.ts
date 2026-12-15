import { create } from "zustand";
import { storageService } from "../services/storage.service";
import type { CartItem, Product } from "../types";

type CartState = {
  items: CartItem[];
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  addItem: (product: Product) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  clear: () => Promise<void>;
  subtotalCents: () => number;
};

async function persist(items: CartItem[]) {
  await storageService.saveCart(items);
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isHydrated: false,

  hydrate: async () => {
    if (get().isHydrated) {
      return;
    }

    const items = await storageService.getCart();
    set({
      items,
      isHydrated: true,
    });
  },

  addItem: async (product) => {
    const existing = get().items.find((item) => item.product.id === product.id);
    let items: CartItem[];

    if (existing) {
      items = get().items.map((item) =>
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      );
    } else {
      items = [...get().items, { product, quantity: 1 }];
    }

    set({ items });
    await persist(items);
  },

  removeItem: async (productId) => {
    const items = get().items.filter((item) => item.product.id !== productId);
    set({ items });
    await persist(items);
  },

  updateQuantity: async (productId, quantity) => {
    if (quantity <= 0) {
      const items = get().items.filter((item) => item.product.id !== productId);
      set({ items });
      await persist(items);
      return;
    }

    const items = get().items.map((item) =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    set({ items });
    await persist(items);
  },

  clear: async () => {
    set({ items: [] });
    await storageService.clearCart();
  },

  subtotalCents: () => {
    return get().items.reduce(
      (accumulator, item) => accumulator + item.quantity * item.product.priceCents,
      0
    );
  },
}));
