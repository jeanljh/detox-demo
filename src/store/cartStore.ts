import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../../shared/apiTypes';
import { persistStorage } from './storage';

export interface CartLine {
  productId: string;
  name: string;
  priceCents: number;
  quantity: number;
  stock: number;
}

interface CartState {
  lines: CartLine[];
  add: (product: Product) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    set => ({
      lines: [],
      add: product =>
        set(state => {
          const existing = state.lines.find(l => l.productId === product.id);
          if (existing) {
            return {
              lines: state.lines.map(l =>
                l.productId === product.id ? { ...l, quantity: Math.min(l.quantity + 1, l.stock) } : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                productId: product.id,
                name: product.name,
                priceCents: product.priceCents,
                quantity: 1,
                stock: product.stock,
              },
            ],
          };
        }),
      increment: id =>
        set(state => ({
          lines: state.lines.map(l =>
            l.productId === id ? { ...l, quantity: Math.min(l.quantity + 1, l.stock) } : l,
          ),
        })),
      decrement: id =>
        set(state => ({
          lines: state.lines
            .map(l => (l.productId === id ? { ...l, quantity: l.quantity - 1 } : l))
            .filter(l => l.quantity > 0),
        })),
      remove: id => set(state => ({ lines: state.lines.filter(l => l.productId !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'shoplite.cart', storage: persistStorage, skipHydration: true },
  ),
);

export const selectItemCount = (s: CartState): number => s.lines.reduce((n, l) => n + l.quantity, 0);

export const selectSubtotalCents = (s: CartState): number =>
  s.lines.reduce((n, l) => n + l.quantity * l.priceCents, 0);
