import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import {
  calculateTotalItems,
  calculateTotalPrice,
  cartReducer,
  createInitialCartState,
} from "./cartReducer";
import type { CartItem, Product } from "../types/product";

const CART_STORAGE_KEY = "@delivery_cart_v1";

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isHydrated: boolean;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

function isValidCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== "object") {
    return false;
  }

  const candidate = item as CartItem;
  return (
    !!candidate.product &&
    typeof candidate.product.id === "string" &&
    typeof candidate.product.name === "string" &&
    typeof candidate.product.description === "string" &&
    typeof candidate.product.imageUrl === "string" &&
    typeof candidate.product.price === "number" &&
    typeof candidate.product.category === "string" &&
    typeof candidate.quantity === "number" &&
    candidate.quantity > 0
  );
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, createInitialCartState());
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isActive = true;

    const hydrate = async () => {
      try {
        const rawValue = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (!rawValue) {
          return;
        }

        const parsedValue = JSON.parse(rawValue) as unknown;
        if (!Array.isArray(parsedValue)) {
          return;
        }

        const validItems = parsedValue.filter(isValidCartItem);
        dispatch({ type: "HYDRATE", items: validItems });
      } catch (error) {
        console.warn("Falha ao hidratar carrinho:", error);
      } finally {
        if (isActive) {
          setIsHydrated(true);
        }
      }
    };

    hydrate();
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items)).catch(
      (error) => {
        console.warn("Falha ao persistir carrinho:", error);
      },
    );
  }, [isHydrated, state.items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      totalItems: calculateTotalItems(state.items),
      totalPrice: calculateTotalPrice(state.items),
      isHydrated,
      addItem: (product) => dispatch({ type: "ADD_ITEM", product }),
      removeItem: (productId) => dispatch({ type: "REMOVE_ITEM", productId }),
      increment: (productId) => dispatch({ type: "INCREMENT", productId }),
      decrement: (productId) => dispatch({ type: "DECREMENT", productId }),
      clearCart: () => dispatch({ type: "CLEAR" }),
    }),
    [isHydrated, state.items],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart deve ser utilizado dentro de CartProvider.");
  }

  return context;
}
