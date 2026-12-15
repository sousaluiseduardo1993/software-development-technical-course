import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, ApiError } from './api';
import type {
  CartItem,
  CreateOrderPayload,
  CreateOrderResponse,
  OrderCartItem,
  OrderDetails,
  OrderItemSnapshot,
  OrderStatus,
  OrderSummary,
  PaymentMethod,
} from '../types';
import { normalizeProduct } from '../utils/normalizeProduct';

const PAYMENT_SIMULATION_DELAY_MS = {
  pix: 600,
  card: 850,
} as const;

const ORDER_STORAGE_KEY = '@tech_delivery:orders_v1';

const FALLBACK_ORDERS: OrderDetails[] = [
  {
    id: 'demo-1001',
    status: 'paid',
    total: 3599.9,
    createdAt: '2026-04-22T16:10:00.000Z',
    itemCount: 2,
    items: [
      {
        productId: 'p1',
        name: 'Notebook Pro 14',
        image: 'https://images.unsplash.com/photo-1517336714739-489689fd1ca8',
        quantity: 1,
        unitPrice: 3199.9,
      },
      {
        productId: 'p8',
        name: 'Mouse Sem Fio',
        image: 'https://images.unsplash.com/photo-1527814050087-3793815479db',
        quantity: 1,
        unitPrice: 400,
      },
    ],
  },
  {
    id: 'demo-1002',
    status: 'pending',
    total: 899.9,
    createdAt: '2026-04-20T12:45:00.000Z',
    itemCount: 1,
    items: [
      {
        productId: 'p4',
        name: 'Headphone ANC',
        image: 'https://images.unsplash.com/photo-1545127398-14699f92334b',
        quantity: 1,
        unitPrice: 899.9,
      },
    ],
  },
];

function sanitizeQuantity(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return 1;
  }

  return Math.floor(quantity);
}

function sanitizeUnitPrice(price: number): number {
  if (!Number.isFinite(price) || price < 0) {
    return 0;
  }

  return Number(price.toFixed(2));
}

function sanitizeTotal(total: number): number {
  if (!Number.isFinite(total) || total < 0) {
    return 0;
  }

  return Number(total.toFixed(2));
}

function sanitizeItemCount(count: number): number {
  if (!Number.isFinite(count) || count < 0) {
    return 0;
  }

  return Math.floor(count);
}

function sanitizeDate(dateString: string): string {
  const timestamp = Date.parse(dateString);

  if (Number.isNaN(timestamp)) {
    return new Date().toISOString();
  }

  return new Date(timestamp).toISOString();
}

function sanitizeStatus(status: unknown): OrderStatus {
  return status === 'pending' ? 'pending' : 'paid';
}

function mapCartItem(item: CartItem): OrderCartItem {
  const product = normalizeProduct(item.product);

  return {
    productId: product.id,
    quantity: sanitizeQuantity(item.quantity),
    unitPrice: sanitizeUnitPrice(product.price),
  };
}

function mapSnapshotItem(item: CartItem): OrderItemSnapshot {
  const product = normalizeProduct(item.product);

  return {
    productId: product.id,
    name: product.name,
    image: product.image,
    quantity: sanitizeQuantity(item.quantity),
    unitPrice: sanitizeUnitPrice(product.price),
  };
}

function mapToSummary(order: OrderDetails): OrderSummary {
  return {
    id: order.id,
    status: order.status,
    total: sanitizeTotal(order.total),
    createdAt: sanitizeDate(order.createdAt),
    itemCount: sanitizeItemCount(order.itemCount),
  };
}

function sortByDateDesc<T extends { createdAt: string }>(orders: T[]): T[] {
  return [...orders].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

function normalizeStoredOrders(rawData: unknown): OrderDetails[] {
  if (!Array.isArray(rawData)) {
    return [];
  }

  return rawData
    .map((order): OrderDetails | null => {
      if (!order || typeof order !== 'object') {
        return null;
      }

      const record = order as Partial<OrderDetails>;
      const id = typeof record.id === 'string' ? record.id.trim() : '';

      if (id.length === 0) {
        return null;
      }

      const items = Array.isArray(record.items)
        ? record.items
            .map((item): OrderItemSnapshot | null => {
              if (!item || typeof item !== 'object') {
                return null;
              }

              const product = item as Partial<OrderItemSnapshot>;
              const productId = typeof product.productId === 'string' ? product.productId.trim() : '';
              const name = typeof product.name === 'string' ? product.name.trim() : '';
              const image = typeof product.image === 'string' ? product.image.trim() : '';

              if (productId.length === 0 || name.length === 0) {
                return null;
              }

              return {
                productId,
                name,
                image,
                quantity: sanitizeQuantity(Number(product.quantity)),
                unitPrice: sanitizeUnitPrice(Number(product.unitPrice)),
              };
            })
            .filter((item): item is OrderItemSnapshot => item !== null)
        : [];

      const itemCount = items.reduce((total, item) => total + sanitizeQuantity(item.quantity), 0);

      return {
        id,
        status: sanitizeStatus(record.status),
        total: sanitizeTotal(Number(record.total)),
        createdAt: sanitizeDate(typeof record.createdAt === 'string' ? record.createdAt : ''),
        itemCount,
        items,
      };
    })
    .filter((order): order is OrderDetails => order !== null);
}

async function loadStoredOrders(): Promise<OrderDetails[]> {
  const rawValue = await AsyncStorage.getItem(ORDER_STORAGE_KEY);

  if (!rawValue) {
    return [];
  }

  try {
    const parsed = JSON.parse(rawValue) as unknown;
    return normalizeStoredOrders(parsed);
  } catch {
    return [];
  }
}

async function saveStoredOrders(orders: OrderDetails[]): Promise<void> {
  const normalized = sortByDateDesc(orders).map((order) => ({
    ...order,
    createdAt: sanitizeDate(order.createdAt),
    total: sanitizeTotal(order.total),
    status: sanitizeStatus(order.status),
    itemCount: sanitizeItemCount(order.itemCount),
    items: order.items.map((item) => ({
      productId: item.productId.trim(),
      name: item.name.trim(),
      image: item.image.trim(),
      quantity: sanitizeQuantity(item.quantity),
      unitPrice: sanitizeUnitPrice(item.unitPrice),
    })),
  }));

  await AsyncStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(normalized));
}

function createOrderSnapshot(orderId: string, status: OrderStatus, cart: CartItem[], total: number): OrderDetails {
  const items = cart.map(mapSnapshotItem);
  const itemCount = items.reduce((sum, item) => sum + sanitizeQuantity(item.quantity), 0);

  return {
    id: orderId,
    status,
    total: sanitizeTotal(total),
    createdAt: new Date().toISOString(),
    itemCount: sanitizeItemCount(itemCount),
    items,
  };
}

async function persistOrderSnapshot(snapshot: OrderDetails): Promise<void> {
  const currentOrders = await loadStoredOrders();
  const remainingOrders = currentOrders.filter((order) => order.id !== snapshot.id);
  await saveStoredOrders([snapshot, ...remainingOrders]);
}

function getFallbackOrders(): OrderDetails[] {
  return sortByDateDesc(FALLBACK_ORDERS).map((order) => ({
    ...order,
    createdAt: sanitizeDate(order.createdAt),
    itemCount: sanitizeItemCount(order.itemCount),
    total: sanitizeTotal(order.total),
    status: sanitizeStatus(order.status),
    items: order.items.map((item) => ({
      ...item,
      quantity: sanitizeQuantity(item.quantity),
      unitPrice: sanitizeUnitPrice(item.unitPrice),
    })),
  }));
}

export async function simulatePayment(method: PaymentMethod): Promise<{ status: 'paid' }> {
  const timeout = PAYMENT_SIMULATION_DELAY_MS[method] ?? PAYMENT_SIMULATION_DELAY_MS.card;

  await new Promise((resolve) => {
    setTimeout(resolve, timeout);
  });

  return { status: 'paid' };
}

export async function createOrder(
  cart: CartItem[],
  total: number,
): Promise<{ orderId: string; status: 'paid' }> {
  const payload: CreateOrderPayload = {
    cart: cart.map(mapCartItem),
    total: sanitizeTotal(total),
  };

  const response = await api.post<CreateOrderResponse>('/orders', payload);

  const orderId = typeof response.orderId === 'string' ? response.orderId.trim() : '';
  const isSuccess = response.success === true;
  const isPaid = response.status === 'paid';

  if (!isSuccess || !isPaid || orderId.length === 0) {
    throw new ApiError('Nao foi possivel concluir o pedido no momento.');
  }

  try {
    const snapshot = createOrderSnapshot(orderId, 'paid', cart, payload.total);
    await persistOrderSnapshot(snapshot);
  } catch {
    // O fluxo principal de compra continua mesmo se o historico local falhar.
  }

  return {
    orderId,
    status: 'paid',
  };
}

export async function getOrders(): Promise<OrderSummary[]> {
  try {
    const storedOrders = await loadStoredOrders();
    const source = storedOrders.length > 0 ? storedOrders : getFallbackOrders();
    return sortByDateDesc(source).map(mapToSummary);
  } catch {
    throw new ApiError('Nao foi possivel carregar seus pedidos agora. Tente novamente.');
  }
}

export async function getOrderById(orderId: string): Promise<OrderDetails> {
  const normalizedOrderId = orderId.trim();

  if (!normalizedOrderId) {
    throw new ApiError('Pedido invalido.');
  }

  try {
    const storedOrders = await loadStoredOrders();
    const storedOrder = storedOrders.find((order) => order.id === normalizedOrderId);

    if (storedOrder) {
      return storedOrder;
    }

    const fallbackOrder = getFallbackOrders().find((order) => order.id === normalizedOrderId);

    if (!fallbackOrder) {
      throw new ApiError('Pedido nao encontrado.');
    }

    return fallbackOrder;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError('Nao foi possivel carregar os detalhes do pedido.');
  }
}
