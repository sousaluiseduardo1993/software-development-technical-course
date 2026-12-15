import type { Product } from '../types';
import { normalizeProducts } from '../utils/normalizeProduct';

const rawProducts: Array<Partial<Product>> = [
  {
    id: '1',
    name: 'iPhone 14 Pro',
    price: 8999.9,
    localImage: require('../../assets/products/iphone-14-pro.jpg'),
    image: 'https://images.unsplash.com/photo-1664478546383-5b9d3e0f126c',
    description: 'Smartphone premium com alta performance e camera avancada.',
  },
  {
    id: '2',
    name: 'MacBook Pro M2',
    price: 15999.9,
    localImage: require('../../assets/products/macbook-pro-m2.jpg'),
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8',
    description: 'Notebook poderoso para desenvolvimento e produtividade.',
  },
  {
    id: '3',
    name: 'Fone Sony WH-1000XM5',
    price: 2499.9,
    localImage: require('../../assets/products/sony-wh-1000xm5.jpg'),
    image: 'https://images.unsplash.com/photo-1580894894513-fc3b8fce2a5c',
    description: 'Cancelamento de ruido lider de mercado.',
  },
  {
    id: '4',
    name: 'Monitor LG UltraWide',
    price: 2999.9,
    localImage: require('../../assets/products/monitor-lg-ultrawide.jpg'),
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04',
    description: 'Tela ampla ideal para produtividade.',
  },
];

export const products: Product[] = normalizeProducts(rawProducts);
