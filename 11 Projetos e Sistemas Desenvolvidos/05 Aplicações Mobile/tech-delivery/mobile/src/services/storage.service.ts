import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { CartItem, Order } from "../types";

const TOKEN_KEY = "@tech_delivery/token";
const CART_KEY = "@tech_delivery/cart";
const GUEST_ORDERS_KEY = "@tech_delivery/guest_orders";

export const storageService = {
  async saveToken(token: string): Promise<void> {
    try {
      if (Platform.OS === "web") {
        await AsyncStorage.setItem(TOKEN_KEY, token);
        return;
      }
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch {
      // Best-effort persistence: auth flow should not crash on storage failures.
    }
  },

  async getToken(): Promise<string | null> {
    try {
      if (Platform.OS === "web") {
        return AsyncStorage.getItem(TOKEN_KEY);
      }
      return SecureStore.getItemAsync(TOKEN_KEY);
    } catch {
      return null;
    }
  },

  async removeToken(): Promise<void> {
    try {
      if (Platform.OS === "web") {
        await AsyncStorage.removeItem(TOKEN_KEY);
        return;
      }
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      // Best-effort cleanup: keep navigation responsive even if storage fails.
    }
  },

  async saveCart(items: CartItem[]): Promise<void> {
    await AsyncStorage.setItem(CART_KEY, JSON.stringify(items));
  },

  async getCart(): Promise<CartItem[]> {
    const raw = await AsyncStorage.getItem(CART_KEY);
    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as CartItem[];
    } catch {
      return [];
    }
  },

  async clearCart(): Promise<void> {
    await AsyncStorage.removeItem(CART_KEY);
  },

  async saveGuestOrder(order: Order): Promise<void> {
    const raw = await AsyncStorage.getItem(GUEST_ORDERS_KEY);
    let currentOrders: Order[] = [];

    if (raw) {
      try {
        currentOrders = JSON.parse(raw) as Order[];
      } catch {
        currentOrders = [];
      }
    }

    const nextOrders = [order, ...currentOrders.filter((entry) => entry.id !== order.id)];
    await AsyncStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(nextOrders));
  },

  async getGuestOrders(): Promise<Order[]> {
    const raw = await AsyncStorage.getItem(GUEST_ORDERS_KEY);
    if (!raw) {
      return [];
    }

    try {
      return JSON.parse(raw) as Order[];
    } catch {
      return [];
    }
  },

  async clearGuestOrders(): Promise<void> {
    await AsyncStorage.removeItem(GUEST_ORDERS_KEY);
  },
};
