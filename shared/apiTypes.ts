export interface User {
  id: string;
  email: string;
  name: string;
  locked?: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  priceCents: number;
  stock: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export interface OrderLine {
  productId: string;
  name: string;
  quantity: number;
  priceCents: number;
}

export interface Address {
  fullName: string;
  street: string;
  city: string;
  postcode: string;
}

export interface PaymentDetails {
  cardNumber: string;
  expiry: string;
  cvc: string;
}

export type OrderStatus = 'PLACED' | 'SHIPPED' | 'DELIVERED';

export interface Order {
  id: string;
  userId: string;
  lines: OrderLine[];
  totalCents: number;
  address: Address;
  cardLast4: string;
  status: OrderStatus;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateOrderRequest {
  lines: Array<{ productId: string; quantity: number }>;
  address: Address;
  payment: PaymentDetails;
}

export interface ApiErrorBody {
  code: string;
  message: string;
}

// Cards the mock server recognises.
export const TEST_CARDS = {
  approved: '4242424242424242',
  declined: '4000000000000002',
} as const;
