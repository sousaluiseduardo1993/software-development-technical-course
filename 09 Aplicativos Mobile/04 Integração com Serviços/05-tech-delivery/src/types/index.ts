import type { NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ImageSourcePropType } from 'react-native';

export type DeviceMode = 'compactPhone' | 'phone' | 'tablet';

export type Product = {
  id: string;
  name: string;
  price: number;
  image: string;
  localImage?: ImageSourcePropType;
  description: string;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type PaymentMethod = 'pix' | 'card';

export type CheckoutFormData = {
  name: string;
  address: string;
};

export type OrderCartItem = {
  productId: string;
  quantity: number;
  unitPrice: number;
};

export type CreateOrderPayload = {
  cart: OrderCartItem[];
  total: number;
};

export type CreateOrderResponse = {
  success: boolean;
  orderId: string;
  status: 'paid' | 'pending' | 'failed' | string;
};

export type OrderStatus = 'paid' | 'pending';

export type OrderItemSnapshot = {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
};

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  itemCount: number;
};

export type OrderDetails = OrderSummary & {
  items: OrderItemSnapshot[];
};

export type UserProfile = {
  name: string;
  email: string;
};

export type Address = {
  id: string;
  street: string;
  number: string;
  city: string;
  zipCode: string;
  isPrimary: boolean;
};

export type CreateAddressPayload = {
  street: string;
  number: string;
  city: string;
  zipCode: string;
};

export type HomeStackParamList = {
  Home: undefined;
  List: undefined;
  Details: { id: string };
  Cart: undefined;
  Checkout: undefined;
  Payment: { checkoutData: CheckoutFormData };
  Confirmation: { orderId: string };
  Error: { message: string; checkoutData: CheckoutFormData };
};

export type OrdersStackParamList = {
  Orders: undefined;
  OrderDetails: { id: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Address: { feedback?: string } | undefined;
  AddAddress: undefined;
  Settings: undefined;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList> | undefined;
  OrdersTab: NavigatorScreenParams<OrdersStackParamList> | undefined;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList> | undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type MainTabScreenProps<T extends keyof MainTabParamList> = BottomTabScreenProps<MainTabParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = NativeStackScreenProps<
  HomeStackParamList,
  T
>;

export type OrdersStackScreenProps<T extends keyof OrdersStackParamList> = NativeStackScreenProps<
  OrdersStackParamList,
  T
>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> = NativeStackScreenProps<
  ProfileStackParamList,
  T
>;

export type HeaderAction = {
  label: string;
  onPress: () => void;
  mode?: 'text' | 'contained-tonal' | 'contained';
  disabled?: boolean;
};
