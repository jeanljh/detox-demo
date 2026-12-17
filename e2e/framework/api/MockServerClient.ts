import type { Order, OrderStatus, Product, User } from '../../../shared/apiTypes';
import { E2EConfig } from '../config';

export type Scenario =
  | { type: 'error'; status: number; code?: string; message?: string; times?: number }
  | { type: 'latency'; delayMs: number; times?: number }
  | { type: 'network'; times?: number }
  | { type: 'empty'; times?: number }
  | { type: 'flaky'; failTimes: number; status?: number };

export type Route = `${'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'} /${string}`;

export interface JournalEntry {
  method: string;
  url: string;
  route: string;
  body?: any;
  status?: number;
  at: string;
}

export class MockServerClient {
  constructor(
    private readonly baseUrl = E2EConfig.mockServerUrl,
    readonly tenant = E2EConfig.tenant,
  ) {}

  private async call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        'x-tenant': this.tenant,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    if (!res.ok) {
      throw new Error(`MockServer ${method} ${path} -> ${res.status}: ${text}`);
    }
    return (text ? JSON.parse(text) : undefined) as T;
  }

  reset(): Promise<void> {
    return this.call('POST', '/__admin/reset');
  }

  createUser(user: { email: string; name?: string; password?: string; locked?: boolean }): Promise<User> {
    return this.call('POST', '/__admin/users', user);
  }

  async createSession(email: string): Promise<string> {
    const { token } = await this.call<{ token: string }>('POST', '/__admin/sessions', { email });
    return token;
  }

  updateProduct(
    id: string,
    patch: Partial<Pick<Product, 'stock' | 'priceCents' | 'name'>>,
  ): Promise<Product> {
    return this.call('PATCH', `/__admin/products/${id}`, patch);
  }

  seedOrder(order: {
    email: string;
    lines: Array<{ productId: string; quantity: number }>;
    status?: OrderStatus;
  }): Promise<Order> {
    return this.call('POST', '/__admin/orders', order);
  }

  setScenario(route: Route, scenario: Scenario): Promise<void> {
    return this.call('POST', '/__admin/scenarios', { route, scenario });
  }

  clearScenarios(): Promise<void> {
    return this.call('DELETE', '/__admin/scenarios');
  }

  requests(route?: Route): Promise<JournalEntry[]> {
    const q = route ? `?route=${encodeURIComponent(route)}` : '';
    return this.call('GET', `/__admin/requests${q}`);
  }
}

export const mockServer = new MockServerClient();
