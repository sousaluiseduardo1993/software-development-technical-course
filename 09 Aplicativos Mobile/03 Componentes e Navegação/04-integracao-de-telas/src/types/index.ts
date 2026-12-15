import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ImageSourcePropType } from 'react-native';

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

export type RootStackParamList = {
  Splash: undefined;
  Home: undefined;
  List: undefined;
  Details: { id: string };
  Cart: undefined;
  Checkout: undefined;
  Confirmation: undefined;
};

export type RootScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;

export type HeaderAction = {
  label: string;
  onPress: () => void;
  mode?: 'text' | 'contained-tonal' | 'contained';
  disabled?: boolean;
};
