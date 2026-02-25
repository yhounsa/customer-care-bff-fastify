import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';

process.env['JWT_SECRET'] = 'test-secret';
process.env['PORT'] = '3003';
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

describe('Orders routes', () => {
  let app: FastifyInstance;
  let adminToken: string;
  let agentToken: string;

  before(async () => {
    app = await buildApp({ logger: false });
    await app.ready();
    adminToken = await getToken(app, 'admin');
    agentToken = await getToken(app, 'agent');
  });

  after(async () => {
    await app.close();
  });

  describe('POST /orders/:id/cancel', () => {
    it('admin can cancel a pending order', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/o2/cancel',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(response.statusCode, 200);
      const body = response.json<{ id: string; status: string }>();
      assert.equal(body.id, 'o2');
      assert.equal(body.status, 'cancelled');
    });

    it('returns 409 when order is already cancelled', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/o2/cancel',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(response.statusCode, 409);
      const body = response.json<{ code: string }>();
      assert.equal(body.code, 'CONFLICT');
    });

    it('returns 409 when order is delivered', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/o3/cancel',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(response.statusCode, 409);
    });

    it('returns 403 when role is agent', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/o1/cancel',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(response.statusCode, 403);
      const body = response.json<{ code: string }>();
      assert.equal(body.code, 'FORBIDDEN');
    });

    it('returns 404 for unknown order', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/unknown-order/cancel',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(response.statusCode, 404);
      const body = response.json<{ code: string }>();
      assert.equal(body.code, 'NOT_FOUND');
    });

    it('returns 401 without token', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/orders/o1/cancel',
      });
      assert.equal(response.statusCode, 401);
    });
  });
});
