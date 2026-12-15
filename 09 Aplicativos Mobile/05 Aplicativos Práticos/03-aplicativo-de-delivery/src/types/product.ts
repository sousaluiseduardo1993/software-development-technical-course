export type ProductCategory = "burger" | "pizza" | "side";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: ProductCategory;
};

export type CartItem = {
  product: Product;
  quantity: number;
};
