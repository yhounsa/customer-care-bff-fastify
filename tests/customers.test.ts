import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';

process.env['JWT_SECRET'] = 'test-secret';
process.env['PORT'] = '3002';
process.env['HOST'] = '127.0.0.1';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'silent';

const { buildApp } = await import('../src/app.js');

async function getToken(app: FastifyInstance, role: 'admin' | 'agent'): Promise<string> {
  const res = await app.inject({
    method: 'POST',
    url: '/auth/token',
    payload: { sub: 'user-1', role },
  });
  return res.json<{ token: string }>().token;
}

describe('Customers routes', () => {
  let app: FastifyInstance;
  let agentToken: string;

  before(async () => {
    app = await buildApp({ logger: false });
    await app.ready();
    agentToken = await getToken(app, 'agent');
  });

  after(async () => {
    await app.close();
  });

  describe('GET /customers/:id', () => {
    it('returns 200 with customer data for valid id', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/c1',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(response.statusCode, 200);
      const body = response.json<{ id: string; name: string }>();
      assert.equal(body.id, 'c1');
      assert.equal(body.name, 'Alice Martin');
    });

    it('returns 404 for unknown customer', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/unknown-id',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(response.statusCode, 404);
      const body = response.json<{ code: string }>();
      assert.equal(body.code, 'NOT_FOUND');
    });

    it('returns 401 without auth token', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/c1',
      });
      assert.equal(response.statusCode, 401);
    });
  });

  describe('GET /customers/:id/orders', () => {
    it('returns 200 with orders array for valid customer', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/c1/orders',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(response.statusCode, 200);
      const body = response.json<Array<{ customerId: string }>>();
      assert.ok(Array.isArray(body));
      assert.ok(body.every((o) => o.customerId === 'c1'));
    });

    it('returns 404 for unknown customer', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/unknown/orders',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(response.statusCode, 404);
    });
  });
});
