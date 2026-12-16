import type { FastifyInstance } from 'fastify';
import { TEST_CARDS } from '../../shared/apiTypes';
import { buildServer } from '../src/app';
import { DEFAULT_PASSWORD } from '../src/seed';

const T = { 'x-tenant': 'unit' };

describe('mock server', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = buildServer();
    await app.ready();
  });
  afterEach(() => app.close());

  const login = async (email = 'shopper@shoplite.test', password = DEFAULT_PASSWORD) =>
    app.inject({ method: 'POST', url: '/auth/login', headers: T, payload: { email, password } });

  describe('auth', () => {
    it('issues a token for valid credentials', async () => {
      const res = await login();
      expect(res.statusCode).toBe(200);
      expect(res.json()).toMatchObject({
        token: expect.any(String),
        user: { email: 'shopper@shoplite.test' },
      });
      expect(res.json().user).not.toHaveProperty('password');
    });

    it.each([
      ['wrong password', 'shopper@shoplite.test', 'nope-nope', 401, 'INVALID_CREDENTIALS'],
      ['unknown user', 'ghost@shoplite.test', DEFAULT_PASSWORD, 401, 'INVALID_CREDENTIALS'],
      ['locked account', 'locked@shoplite.test', DEFAULT_PASSWORD, 423, 'ACCOUNT_LOCKED'],
    ])('rejects %s', async (_name, email, password, status, code) => {
      const res = await login(email, password);
      expect(res.statusCode).toBe(status);
      expect(res.json().code).toBe(code);
    });
  });

  describe('catalog', () => {
    it('paginates, filters and searches products', async () => {
      const page2 = await app.inject({ url: '/products?page=2&pageSize=10', headers: T });
      expect(page2.json()).toMatchObject({ page: 2, totalPages: 4, totalItems: 40 });
      expect(page2.json().items[0].id).toBe('p-011');

      const audio = await app.inject({ url: '/products?categoryId=audio&pageSize=50', headers: T });
      expect(audio.json().items.every((p: { categoryId: string }) => p.categoryId === 'audio')).toBe(true);

      const search = await app.inject({ url: '/products?query=watch', headers: T });
      expect(search.json().items.map((p: { name: string }) => p.name)).toEqual(
        expect.arrayContaining(['Orbit Watch', 'Trail Watch', 'Swim Watch']),
      );
    });

    it('returns 404 for an unknown product', async () => {
      const res = await app.inject({ url: '/products/p-999', headers: T });
      expect(res.statusCode).toBe(404);
    });
  });

  describe('orders', () => {
    const order = (cardNumber: string, quantity = 1) => ({
      lines: [{ productId: 'p-001', quantity }],
      address: { fullName: 'A B', street: '1 St', city: 'C', postcode: 'AB1 2CD' },
      payment: { cardNumber, expiry: '12/39', cvc: '123' },
    });

    it('places an order, decrements stock and lists it', async () => {
      const { token } = (await login()).json();
      const auth = { ...T, authorization: `Bearer ${token}` };
      const before = (await app.inject({ url: '/products/p-001', headers: T })).json().stock;

      const created = await app.inject({
        method: 'POST',
        url: '/orders',
        headers: auth,
        payload: order(TEST_CARDS.approved),
      });
      expect(created.statusCode).toBe(201);
      expect(created.json()).toMatchObject({ status: 'PLACED', cardLast4: '4242' });

      const after = (await app.inject({ url: '/products/p-001', headers: T })).json().stock;
      expect(after).toBe(before - 1);

      const list = await app.inject({ url: '/orders', headers: auth });
      expect(list.json()).toHaveLength(1);
    });

    it('declines the test decline card', async () => {
      const { token } = (await login()).json();
      const res = await app.inject({
        method: 'POST',
        url: '/orders',
        headers: { ...T, authorization: `Bearer ${token}` },
        payload: order(TEST_CARDS.declined),
      });
      expect(res.statusCode).toBe(402);
      expect(res.json().code).toBe('CARD_DECLINED');
    });

    it('requires auth', async () => {
      const res = await app.inject({ url: '/orders', headers: T });
      expect(res.statusCode).toBe(401);
    });
  });

  describe('scenarios', () => {
    const setScenario = (route: string, scenario: object) =>
      app.inject({ method: 'POST', url: '/__admin/scenarios', headers: T, payload: { route, scenario } });

    it('injects an error a limited number of times', async () => {
      await setScenario('GET /products', { type: 'error', status: 500, times: 1 });
      expect((await app.inject({ url: '/products', headers: T })).statusCode).toBe(500);
      expect((await app.inject({ url: '/products', headers: T })).statusCode).toBe(200);
    });

    it('fails flaky routes N times then recovers', async () => {
      await setScenario('GET /products/:id', { type: 'flaky', failTimes: 2 });
      const codes = [];
      for (let i = 0; i < 3; i += 1) {
        codes.push((await app.inject({ url: '/products/p-001', headers: T })).statusCode);
      }
      expect(codes).toEqual([503, 503, 200]);
    });

    it('returns empty collections', async () => {
      await setScenario('GET /products', { type: 'empty' });
      expect((await app.inject({ url: '/products', headers: T })).json().items).toEqual([]);
    });

    it('adds latency', async () => {
      await setScenario('GET /categories', { type: 'latency', delayMs: 150 });
      const started = Date.now();
      await app.inject({ url: '/categories', headers: T });
      expect(Date.now() - started).toBeGreaterThanOrEqual(140);
    });

    it('rejects malformed routes', async () => {
      const res = await setScenario('products', { type: 'empty' });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('tenancy and admin', () => {
    it('isolates state between tenants', async () => {
      await app.inject({
        method: 'PATCH',
        url: '/__admin/products/p-001',
        headers: { 'x-tenant': 'a' },
        payload: { stock: 0 },
      });
      const a = await app.inject({ url: '/products/p-001', headers: { 'x-tenant': 'a' } });
      const b = await app.inject({ url: '/products/p-001', headers: { 'x-tenant': 'b' } });
      expect(a.json().stock).toBe(0);
      expect(b.json().stock).toBeGreaterThan(0);
    });

    it('resets a tenant to seed data', async () => {
      await app.inject({
        method: 'PATCH',
        url: '/__admin/products/p-001',
        headers: T,
        payload: { stock: 0 },
      });
      await app.inject({ method: 'POST', url: '/__admin/reset', headers: T });
      expect((await app.inject({ url: '/products/p-001', headers: T })).json().stock).toBeGreaterThan(0);
    });

    it('issues session tokens without a password', async () => {
      const { token } = (
        await app.inject({
          method: 'POST',
          url: '/__admin/sessions',
          headers: T,
          payload: { email: 'shopper@shoplite.test' },
        })
      ).json();
      const me = await app.inject({ url: '/me', headers: { ...T, authorization: `Bearer ${token}` } });
      expect(me.json().email).toBe('shopper@shoplite.test');
    });

    it('hides passwords in the journal', async () => {
      await login();
      const journal = (
        await app.inject({ url: '/__admin/requests?route=POST%20/auth/login', headers: T })
      ).json();
      expect(journal[0].body).toEqual({ email: 'shopper@shoplite.test', password: '***' });
    });

    it('journals requests and redacts card data', async () => {
      const { token } = (await login()).json();
      await app.inject({
        method: 'POST',
        url: '/orders',
        headers: { ...T, authorization: `Bearer ${token}` },
        payload: {
          lines: [{ productId: 'p-002', quantity: 1 }],
          address: { fullName: 'A B', street: '1 St', city: 'C', postcode: 'AB1' },
          payment: { cardNumber: TEST_CARDS.approved, expiry: '12/39', cvc: '123' },
        },
      });
      const journal = (
        await app.inject({ url: '/__admin/requests?route=POST%20/orders', headers: T })
      ).json();
      expect(journal).toHaveLength(1);
      expect(journal[0].body.payment).toEqual({ cardNumber: '****4242', expiry: '12/39', cvc: '***' });
      expect(journal[0].status).toBe(201);
    });
  });
});
