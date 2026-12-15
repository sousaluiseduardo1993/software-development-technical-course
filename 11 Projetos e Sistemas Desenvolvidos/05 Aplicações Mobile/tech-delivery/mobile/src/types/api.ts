export type User = {
  id: number;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  imageKey: ProductImageKey;
  featured: boolean;
  stock: number;
};

export type ProductImageKey =
  | "iphone-14-pro"
  | "macbook-pro-m2"
  | "monitor-lg-ultrawide"
  | "sony-wh-1000xm5";

export type CartItem = {
  product: Product;
  quantity: number;
};

export type DeliveryInput = {
  recipientName: string;
  phone: string;
  addressLine: string;
};

export type CreateOrderInput = {
  items: Array<{
    productId: number;
    quantity: number;
  }>;
  delivery: DeliveryInput;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  product: Product;
};

export type OrderStatus = "pending" | "processing" | "delivered";

export type Order = {
  id: number;
  userId: number | null;
  status: OrderStatus;
  subtotalCents: number;
  totalCents: number;
  recipientName: string;
  phone: string;
  addressLine: string;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
};

export type ApiDataResponse<T> = {
  data: T;
};

export type ApiError = {
  message: string;
  statusCode: number;
  details?: unknown;
};
