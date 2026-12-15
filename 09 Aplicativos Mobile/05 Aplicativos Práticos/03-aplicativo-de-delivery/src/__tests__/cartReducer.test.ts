import {
  calculateTotalItems,
  calculateTotalPrice,
  cartReducer,
  createInitialCartState,
} from "../hooks/cartReducer";
import type { Product } from "../types/product";

const burger: Product = {
  id: "burger-1",
  name: "Smash Burger",
  description: "Pao, carne e queijo.",
  price: 25,
  imageUrl: "https://example.com/burger.jpg",
  category: "burger",
};

const fries: Product = {
  id: "side-1",
  name: "Batata",
  description: "Porcao individual.",
  price: 12,
  imageUrl: "https://example.com/fries.jpg",
  category: "side",
};

describe("cartReducer", () => {
  it("adiciona item novo ao carrinho", () => {
    const state = createInitialCartState();
    const nextState = cartReducer(state, { type: "ADD_ITEM", product: burger });

    expect(nextState.items).toHaveLength(1);
    expect(nextState.items[0]?.product.id).toBe("burger-1");
    expect(nextState.items[0]?.quantity).toBe(1);
  });

  it("incrementa quantidade ao adicionar item existente", () => {
    const state = {
      items: [{ product: burger, quantity: 1 }],
    };

    const nextState = cartReducer(state, { type: "ADD_ITEM", product: burger });
    expect(nextState.items[0]?.quantity).toBe(2);
  });

  it("incrementa e decrementa item corretamente", () => {
    const state = {
      items: [{ product: burger, quantity: 2 }],
    };

    const incremented = cartReducer(state, {
      type: "INCREMENT",
      productId: "burger-1",
    });
    expect(incremented.items[0]?.quantity).toBe(3);

    const decremented = cartReducer(incremented, {
      type: "DECREMENT",
      productId: "burger-1",
    });
    expect(decremented.items[0]?.quantity).toBe(2);
  });

  it("remove item quando quantidade chega a zero", () => {
    const state = {
      items: [{ product: burger, quantity: 1 }],
    };

    const nextState = cartReducer(state, {
      type: "DECREMENT",
      productId: "burger-1",
    });
    expect(nextState.items).toHaveLength(0);
  });

  it("remove e limpa carrinho", () => {
    const state = {
      items: [
        { product: burger, quantity: 1 },
        { product: fries, quantity: 2 },
      ],
    };

    const removed = cartReducer(state, { type: "REMOVE_ITEM", productId: "side-1" });
    expect(removed.items).toHaveLength(1);
    expect(removed.items[0]?.product.id).toBe("burger-1");

    const cleared = cartReducer(removed, { type: "CLEAR" });
    expect(cleared.items).toHaveLength(0);
  });

  it("hidrata estado com dados persistidos", () => {
    const state = createInitialCartState();
    const hydrated = cartReducer(state, {
      type: "HYDRATE",
      items: [{ product: fries, quantity: 3 }],
    });

    expect(hydrated.items).toHaveLength(1);
    expect(hydrated.items[0]?.quantity).toBe(3);
  });

  it("calcula totais corretamente", () => {
    const items = [
      { product: burger, quantity: 2 },
      { product: fries, quantity: 1 },
    ];

    expect(calculateTotalItems(items)).toBe(3);
    expect(calculateTotalPrice(items)).toBe(62);
  });
});
