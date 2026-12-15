import type { NavigatorScreenParams } from "@react-navigation/native";

export type AuthRedirectTarget = {
  screen: "Checkout" | "Orders";
};

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  AuthStack: { redirectTo?: AuthRedirectTarget } | undefined;
  MainStack: NavigatorScreenParams<MainStackParamList> | undefined;
};

export type AuthStackParamList = {
  Login: { redirectTo?: AuthRedirectTarget } | undefined;
  Register: { redirectTo?: AuthRedirectTarget } | undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Products: { q?: string } | undefined;
  Cart: undefined;
  Orders: undefined;
};

export type MainStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList> | undefined;
  ProductDetails: { productId: number };
  Checkout: undefined;
  OrderDetails: { orderId: number };
};
