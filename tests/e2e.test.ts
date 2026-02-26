import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';

process.env['JWT_SECRET'] = 'e2e-secret';
process.env['PORT'] = '3099';
process.env['HOST'] = '127.0.0.1';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'silent';

const { buildApp } = await import('../src/app.js');

const BASE_URL = 'http://127.0.0.1:3099';

async function getAdminToken(): Promise<string> {
  const res = await fetch(`${BASE_URL}/auth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sub: 'admin-e2e', role: 'admin' }),
  });
  const body = (await res.json()) as { token: string };
  return body.token;
}

async function getAgentToken(): Promise<string> {
  const res = await fetch(`${BASE_URL}/auth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sub: 'agent-e2e', role: 'agent' }),
  });
  const body = (await res.json()) as { token: string };
  return body.token;
}

describe('E2E — all swagger endpoints', () => {
  let app: FastifyInstance;
  let adminToken: string;
  let agentToken: string;

  before(async () => {
    app = await buildApp({ logger: false });
    await app.listen({ port: 3099, host: '127.0.0.1' });
    adminToken = await getAdminToken();
    agentToken = await getAgentToken();
  });

  after(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('returns 200 with status ok, uptime and timestamp', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      assert.equal(res.status, 200);
      const body = (await res.json()) as { status: string; uptime: number; timestamp: string };
      assert.equal(body.status, 'ok');
      assert.equal(typeof body.uptime, 'number');
      assert.ok(body.uptime >= 0);
      assert.match(body.timestamp, /^\d{4}-\d{2}-\d{2}T/);
    });
  });

  describe('GET /docs/json', () => {
    it('returns a valid OpenAPI 3.0 spec', async () => {
      const res = await fetch(`${BASE_URL}/docs/json`);
      assert.equal(res.status, 200);
      const spec = (await res.json()) as { openapi: string; info: { title: string }; paths: Record<string, unknown> };
      assert.match(spec.openapi, /^3\./);
      assert.equal(spec.info.title, 'Customer Care BFF');
      assert.ok('/health' in spec.paths, 'spec must expose /health');
      assert.ok('/auth/token' in spec.paths, 'spec must expose /auth/token');
      assert.ok('/customers/{id}' in spec.paths, 'spec must expose /customers/{id}');
      assert.ok('/customers/{id}/orders' in spec.paths, 'spec must expose /customers/{id}/orders');
      assert.ok('/orders/{id}/cancel' in spec.paths, 'spec must expose /orders/{id}/cancel');
    });
  });

  describe('POST /auth/token', () => {
    it('issues a JWT for admin role', async () => {
      const res = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sub: 'test-admin', role: 'admin' }),
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { token: string };
      assert.equal(typeof body.token, 'string');
      assert.ok(body.token.split('.').length === 3, 'should be a JWT with 3 parts');
    });

    it('issues a JWT for agent role', async () => {
      const res = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sub: 'test-agent', role: 'agent' }),
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { token: string };
      assert.equal(typeof body.token, 'string');
    });

    it('returns 400 for invalid role', async () => {
      const res = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sub: 'u1', role: 'superuser' }),
      });
      assert.equal(res.status, 400);
    });

    it('returns 400 when body is missing required fields', async () => {
      const res = await fetch(`${BASE_URL}/auth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ sub: 'u1' }),
      });
      assert.equal(res.status, 400);
    });
  });

  describe('GET /customers/:id', () => {
    it('returns 200 with customer data', async () => {
      const res = await fetch(`${BASE_URL}/customers/c1`, {
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { id: string; name: string; email: string };
      assert.equal(body.id, 'c1');
      assert.equal(body.name, 'Alice Martin');
      assert.equal(body.email, 'alice@example.com');
    });

    it('returns 404 for unknown customer', async () => {
      const res = await fetch(`${BASE_URL}/customers/does-not-exist`, {
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(res.status, 404);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'NOT_FOUND');
    });

    it('returns 401 without token', async () => {
      const res = await fetch(`${BASE_URL}/customers/c1`);
      assert.equal(res.status, 401);
    });

    it('returns 401 with a tampered token', async () => {
      const res = await fetch(`${BASE_URL}/customers/c1`, {
        headers: { authorization: 'Bearer bad.token.here' },
      });
      assert.equal(res.status, 401);
    });
  });

  describe('GET /customers/:id/orders', () => {
    it('returns 200 with orders array belonging to the customer', async () => {
      const res = await fetch(`${BASE_URL}/customers/c1/orders`, {
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as Array<{ customerId: string }>;
      assert.ok(Array.isArray(body));
      assert.ok(body.length > 0);
      assert.ok(body.every((o) => o.customerId === 'c1'));
    });

    it('returns 404 for unknown customer', async () => {
      const res = await fetch(`${BASE_URL}/customers/unknown/orders`, {
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(res.status, 404);
    });

    it('returns 401 without token', async () => {
      const res = await fetch(`${BASE_URL}/customers/c1/orders`);
      assert.equal(res.status, 401);
    });
  });

  describe('POST /orders/:id/cancel', () => {
    it('admin can cancel a cancellable order', async () => {
      const res = await fetch(`${BASE_URL}/orders/o2/cancel`, {
        method: 'POST',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(res.status, 200);
      const body = (await res.json()) as { id: string; status: string };
      assert.equal(body.id, 'o2');
      assert.equal(body.status, 'cancelled');
    });

    it('returns 409 when order is already cancelled', async () => {
      const res = await fetch(`${BASE_URL}/orders/o2/cancel`, {
        method: 'POST',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(res.status, 409);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'CONFLICT');
    });

    it('returns 409 when order is in non-cancellable state', async () => {
      const res = await fetch(`${BASE_URL}/orders/o3/cancel`, {
        method: 'POST',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(res.status, 409);
    });

    it('returns 403 when role is agent', async () => {
      const res = await fetch(`${BASE_URL}/orders/o1/cancel`, {
        method: 'POST',
        headers: { authorization: `Bearer ${agentToken}` },
      });
      assert.equal(res.status, 403);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'FORBIDDEN');
    });

    it('returns 404 for unknown order', async () => {
      const res = await fetch(`${BASE_URL}/orders/unknown-order/cancel`, {
        method: 'POST',
        headers: { authorization: `Bearer ${adminToken}` },
      });
      assert.equal(res.status, 404);
      const body = (await res.json()) as { code: string };
      assert.equal(body.code, 'NOT_FOUND');
    });

    it('returns 401 without token', async () => {
      const res = await fetch(`${BASE_URL}/orders/o1/cancel`, { method: 'POST' });
      assert.equal(res.status, 401);
    });
  });
});
