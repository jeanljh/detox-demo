import type {
  Category,
  CreateOrderRequest,
  LoginResponse,
  Order,
  Page,
  Product,
  User,
} from '../../shared/apiTypes';
import { request } from './client';

export interface ProductQuery {
  query?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

const qs = (params: Record<string, string | number | undefined>): string => {
  const parts = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return parts.length ? `?${parts.join('&')}` : '';
};

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>('POST', '/auth/login', { body: { email, password } }),
  me: () => request<User>('GET', '/me'),
  categories: () => request<Category[]>('GET', '/categories'),
  products: ({ query, categoryId, page = 1, pageSize = 10 }: ProductQuery) =>
    request<Page<Product>>('GET', `/products${qs({ query, categoryId, page, pageSize })}`),
  product: (id: string) => request<Product>('GET', `/products/${encodeURIComponent(id)}`),
  createOrder: (body: CreateOrderRequest) => request<Order>('POST', '/orders', { body }),
  orders: () => request<Order[]>('GET', '/orders'),
  order: (id: string) => request<Order>('GET', `/orders/${encodeURIComponent(id)}`),
};
