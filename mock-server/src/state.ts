import type { Category, Order, Product } from '../../shared/apiTypes';
import { ScenarioRegistry } from './scenarios';
import { seedCategories, seedProducts, seedUsers, StoredUser } from './seed';

export interface JournalEntry {
  method: string;
  url: string;
  route: string;
  body?: unknown;
  status?: number;
  at: string;
}

// Each Detox worker gets its own tenant.
export class TenantState {
  users: StoredUser[] = seedUsers();
  categories: Category[] = seedCategories();
  products: Product[] = seedProducts();
  orders: Order[] = [];
  tokens = new Map<string, string>(); // token -> userId
  journal: JournalEntry[] = [];
  scenarios = new ScenarioRegistry();
  private orderSeq = 1000;

  nextOrderId(): string {
    this.orderSeq += 1;
    return `SL-${this.orderSeq}`;
  }

  issueToken(userId: string): string {
    const token = `tok_${userId}_${Math.random().toString(36).slice(2, 10)}`;
    this.tokens.set(token, userId);
    return token;
  }
}

export class TenantRegistry {
  private tenants = new Map<string, TenantState>();

  get(tenant: string): TenantState {
    let s = this.tenants.get(tenant);
    if (!s) {
      s = new TenantState();
      this.tenants.set(tenant, s);
    }
    return s;
  }

  reset(tenant: string): TenantState {
    const s = new TenantState();
    this.tenants.set(tenant, s);
    return s;
  }

  count(): number {
    return this.tenants.size;
  }
}
