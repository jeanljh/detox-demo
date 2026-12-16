import Fastify, { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type {
  Address,
  CreateOrderRequest,
  Order,
  OrderStatus,
  Page,
  PaymentDetails,
  Product,
  User,
} from '../../shared/apiTypes';
import { TEST_CARDS } from '../../shared/apiTypes';
import { routeKey, Scenario } from './scenarios';
import { DEFAULT_PASSWORD, StoredUser } from './seed';
import { TenantRegistry, TenantState } from './state';

declare module 'fastify' {
  interface FastifyRequest {
    tenant: TenantState;
    tenantId: string;
    emptyScenario: boolean;
  }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

const fail = (reply: FastifyReply, status: number, code: string, message: string) =>
  reply.code(status).send({ code, message });

const toPublicUser = ({ password: _password, ...user }: StoredUser): User => user;

const isAdmin = (url: string) => url.startsWith('/__admin') || url === '/health';

const redact = (body: unknown): unknown => {
  if (!body || typeof body !== 'object') {
    return body;
  }
  const copy = { ...body } as { password?: string; payment?: Partial<PaymentDetails> };
  if (copy.password !== undefined) {
    copy.password = '***';
  }
  if (copy.payment) {
    const last4 = (copy.payment.cardNumber ?? '').slice(-4);
    copy.payment = { ...copy.payment, cardNumber: `****${last4}`, cvc: '***' };
  }
  return copy;
};

export interface BuildOptions {
  logger?: boolean;
}

export function buildServer({ logger = false }: BuildOptions = {}): FastifyInstance {
  const app = Fastify({ logger });
  const tenants = new TenantRegistry();

  app.decorateRequest('tenant', null as unknown as TenantState);
  app.decorateRequest('tenantId', '');
  app.decorateRequest('emptyScenario', false);

  app.addHook('onRequest', async (req, reply) => {
    const header = req.headers['x-tenant'];
    req.tenantId = (Array.isArray(header) ? header[0] : header) || 'default';
    req.tenant = tenants.get(req.tenantId);

    if (isAdmin(req.url)) {
      return;
    }
    const scenario: Scenario | undefined = req.tenant.scenarios.take(
      routeKey(req.method, req.routeOptions.url ?? req.url),
    );
    if (!scenario) {
      return;
    }
    switch (scenario.type) {
      case 'latency':
        await sleep(scenario.delayMs);
        return;
      case 'empty':
        req.emptyScenario = true;
        return;
      case 'network':
        // No response at all: the client sees a network error.
        reply.hijack();
        req.raw.socket.destroy();
        return;
      case 'flaky':
        return fail(reply, scenario.status ?? 503, 'FLAKY', 'Injected transient failure');
      case 'error':
        return fail(
          reply,
          scenario.status,
          scenario.code ?? 'INJECTED_ERROR',
          scenario.message ?? 'Injected failure',
        );
    }
  });

  app.addHook('onResponse', async (req, reply) => {
    if (isAdmin(req.url)) {
      return;
    }
    req.tenant.journal.push({
      method: req.method,
      url: req.url,
      route: routeKey(req.method, req.routeOptions.url ?? req.url),
      body: redact(req.body),
      status: reply.statusCode,
      at: new Date().toISOString(),
    });
  });

  const requireUser = (req: FastifyRequest, reply: FastifyReply) => {
    const auth = req.headers.authorization ?? '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const userId = req.tenant.tokens.get(token);
    const user = req.tenant.users.find(u => u.id === userId);
    if (!user) {
      fail(reply, 401, 'UNAUTHORIZED', 'Sign in required');
      return undefined;
    }
    return user;
  };

  app.get('/health', async () => ({ ok: true, tenants: tenants.count() }));

  app.post<{ Body: { email?: string; password?: string } }>('/auth/login', async (req, reply) => {
    const { email = '', password = '' } = req.body ?? {};
    const user = req.tenant.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) {
      return fail(reply, 401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
    }
    if (user.locked) {
      return fail(reply, 423, 'ACCOUNT_LOCKED', 'Account is locked');
    }
    return { token: req.tenant.issueToken(user.id), user: toPublicUser(user) };
  });

  app.get('/me', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) {
      return reply;
    }
    return toPublicUser(user);
  });

  app.get('/categories', async req => (req.emptyScenario ? [] : req.tenant.categories));

  app.get<{ Querystring: { query?: string; categoryId?: string; page?: string; pageSize?: string } }>(
    '/products',
    async (req): Promise<Page<Product>> => {
      const page = Math.max(1, Number(req.query.page ?? 1));
      const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize ?? 10)));
      const q = (req.query.query ?? '').toLowerCase();
      const all = req.emptyScenario
        ? []
        : req.tenant.products.filter(
            p =>
              (!req.query.categoryId || p.categoryId === req.query.categoryId) &&
              (!q || p.name.toLowerCase().includes(q)),
          );
      const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
      return {
        items: all.slice((page - 1) * pageSize, page * pageSize),
        page,
        pageSize,
        totalPages,
        totalItems: all.length,
      };
    },
  );

  app.get<{ Params: { id: string } }>('/products/:id', async (req, reply) => {
    const product = req.tenant.products.find(p => p.id === req.params.id);
    return product ?? fail(reply, 404, 'NOT_FOUND', 'Product not found');
  });

  app.post<{ Body: CreateOrderRequest }>('/orders', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) {
      return reply;
    }
    const { lines = [], address, payment } = req.body ?? ({} as CreateOrderRequest);
    if (!lines.length || !address || !payment) {
      return fail(reply, 400, 'INVALID_ORDER', 'Order needs lines, address and payment');
    }
    if (payment.cardNumber === TEST_CARDS.declined) {
      return fail(reply, 402, 'CARD_DECLINED', 'Card declined');
    }
    const resolved = [];
    for (const line of lines) {
      const product = req.tenant.products.find(p => p.id === line.productId);
      if (!product) {
        return fail(reply, 400, 'UNKNOWN_PRODUCT', `Unknown product ${line.productId}`);
      }
      if (product.stock < line.quantity) {
        return fail(reply, 409, 'OUT_OF_STOCK', `${product.name} is out of stock`);
      }
      resolved.push({ product, quantity: line.quantity });
    }
    resolved.forEach(({ product, quantity }) => {
      product.stock -= quantity;
    });
    const order: Order = {
      id: req.tenant.nextOrderId(),
      userId: user.id,
      lines: resolved.map(({ product, quantity }) => ({
        productId: product.id,
        name: product.name,
        quantity,
        priceCents: product.priceCents,
      })),
      totalCents: resolved.reduce((n, r) => n + r.product.priceCents * r.quantity, 0),
      address,
      cardLast4: payment.cardNumber.slice(-4),
      status: 'PLACED',
      createdAt: new Date().toISOString(),
    };
    req.tenant.orders.unshift(order);
    return reply.code(201).send(order);
  });

  app.get('/orders', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) {
      return reply;
    }
    return req.emptyScenario ? [] : req.tenant.orders.filter(o => o.userId === user.id);
  });

  app.get<{ Params: { id: string } }>('/orders/:id', async (req, reply) => {
    const user = requireUser(req, reply);
    if (!user) {
      return reply;
    }
    const order = req.tenant.orders.find(o => o.id === req.params.id && o.userId === user.id);
    return order ?? fail(reply, 404, 'NOT_FOUND', 'Order not found');
  });

  // Admin routes, used only by tests.

  app.post('/__admin/reset', async req => {
    tenants.reset(req.tenantId);
    return { ok: true, tenant: req.tenantId };
  });

  app.post<{ Body: { email: string; name?: string; password?: string; locked?: boolean } }>(
    '/__admin/users',
    async (req, reply) => {
      const { email, name = 'Test User', password = DEFAULT_PASSWORD, locked = false } = req.body;
      if (req.tenant.users.some(u => u.email === email)) {
        return fail(reply, 409, 'EXISTS', 'User exists');
      }
      const user = { id: `u-${req.tenant.users.length + 1}-${Date.now()}`, email, name, password, locked };
      req.tenant.users.push(user);
      return reply.code(201).send(toPublicUser(user));
    },
  );

  app.post<{ Body: { email: string } }>('/__admin/sessions', async (req, reply) => {
    const user = req.tenant.users.find(u => u.email === req.body.email);
    if (!user) {
      return fail(reply, 404, 'NOT_FOUND', 'No such user');
    }
    return { token: req.tenant.issueToken(user.id) };
  });

  app.patch<{ Params: { id: string }; Body: Partial<Pick<Product, 'stock' | 'priceCents' | 'name'>> }>(
    '/__admin/products/:id',
    async (req, reply) => {
      const product = req.tenant.products.find(p => p.id === req.params.id);
      if (!product) {
        return fail(reply, 404, 'NOT_FOUND', 'Product not found');
      }
      Object.assign(product, req.body);
      return product;
    },
  );

  app.post<{
    Body: {
      email: string;
      lines: Array<{ productId: string; quantity: number }>;
      status?: OrderStatus;
      address?: Address;
    };
  }>('/__admin/orders', async (req, reply) => {
    const user = req.tenant.users.find(u => u.email === req.body.email);
    if (!user) {
      return fail(reply, 404, 'NOT_FOUND', 'No such user');
    }
    const lines = req.body.lines.map(l => {
      const p = req.tenant.products.find(x => x.id === l.productId);
      if (!p) {
        throw new Error(`Unknown product ${l.productId}`);
      }
      return { productId: p.id, name: p.name, quantity: l.quantity, priceCents: p.priceCents };
    });
    const order: Order = {
      id: req.tenant.nextOrderId(),
      userId: user.id,
      lines,
      totalCents: lines.reduce((n, l) => n + l.priceCents * l.quantity, 0),
      address: req.body.address ?? {
        fullName: user.name,
        street: '1 Test St',
        city: 'Testville',
        postcode: 'T35 7ST',
      },
      cardLast4: '4242',
      status: req.body.status ?? 'PLACED',
      createdAt: new Date().toISOString(),
    };
    req.tenant.orders.unshift(order);
    return reply.code(201).send(order);
  });

  app.post<{ Body: { route: string; scenario: Scenario } }>('/__admin/scenarios', async (req, reply) => {
    const { route, scenario } = req.body;
    if (!/^(GET|POST|PUT|PATCH|DELETE) \//.test(route ?? '')) {
      return fail(reply, 400, 'BAD_ROUTE', 'route must look like "GET /products"');
    }
    return reply.code(201).send(req.tenant.scenarios.set(route, scenario));
  });

  app.get('/__admin/scenarios', async req => req.tenant.scenarios.list());

  app.delete('/__admin/scenarios', async req => {
    req.tenant.scenarios.clear();
    return { ok: true };
  });

  app.get<{ Querystring: { route?: string } }>('/__admin/requests', async req =>
    req.query.route ? req.tenant.journal.filter(j => j.route === req.query.route) : req.tenant.journal,
  );

  return app;
}
