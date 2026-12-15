import type { Product } from "../types/product";

export const mockProducts: Product[] = [
  {
    id: "burger-classic",
    name: "Classic Burger",
    description:
      "Pao brioche, blend bovino 160g, queijo cheddar, alface, tomate e maionese da casa.",
    price: 29.9,
    imageUrl:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
    category: "burger",
  },
  {
    id: "burger-bacon",
    name: "Bacon Melt",
    description:
      "Hamburguer artesanal 180g, cheddar cremoso, cebola caramelizada e bacon crocante.",
    price: 34.9,
    imageUrl:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80",
    category: "burger",
  },
  {
    id: "pizza-margherita",
    name: "Pizza Margherita",
    description:
      "Molho de tomate italiano, muzzarela, manjericao fresco e azeite extravirgem.",
    price: 52.0,
    imageUrl:
      "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1200&q=80",
    category: "pizza",
  },
  {
    id: "pizza-calabresa",
    name: "Pizza Calabresa",
    description:
      "Muzzarela, calabresa fatiada, cebola roxa e toque de oregano.",
    price: 56.0,
    imageUrl:
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=1200&q=80",
    category: "pizza",
  },
  {
    id: "fries-crispy",
    name: "Batata Frita Crocante",
    description: "Porcao individual de batata frita sequinha com sal especial.",
    price: 14.5,
    imageUrl:
      "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?auto=format&fit=crop&w=1200&q=80",
    category: "side",
  },
  {
    id: "onion-rings",
    name: "Onion Rings",
    description:
      "Aneis de cebola empanados, crocantes por fora e macios por dentro.",
    price: 16.9,
    imageUrl:
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=1200&q=80",
    category: "side",
  },
  {
    id: "soda-cola",
    name: "Refrigerante Cola 350ml",
    description: "Lata gelada para acompanhar seu pedido.",
    price: 6.5,
    imageUrl:
      "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=1200&q=80",
    category: "side",
  },
  {
    id: "combo-party",
    name: "Combo Festa",
    description:
      "1 pizza media + 2 burgers classicos + 1 porcao de batata para compartilhar.",
    price: 109.9,
    imageUrl:
      "https://images.unsplash.com/photo-1571066811602-716837d681de?auto=format&fit=crop&w=1200&q=80",
    category: "side",
  },
];
