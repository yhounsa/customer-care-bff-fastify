import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';

process.env['JWT_SECRET'] = 'test-secret';
process.env['PORT'] = '3004';
process.env['HOST'] = '127.0.0.1';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'silent';

const { buildApp } = await import('../src/app.js');

describe('Auth', () => {
  let app: FastifyInstance;

  before(async () => {
    app = await buildApp({ logger: false });
    await app.ready();
  });

  after(async () => {
    await app.close();
  });

  describe('POST /auth/token', () => {
    it('returns a JWT for valid admin credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/auth/token',
        payload: { sub: 'admin-1', role: 'admin' },
      });
      assert.equal(response.statusCode, 200);
      const body = response.json<{ token: string }>();
      assert.equal(typeof body.token, 'string');
      assert.ok(body.token.length > 0);
    });

    it('returns a JWT for valid agent credentials', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/auth/token',
        payload: { sub: 'agent-1', role: 'agent' },
      });
      assert.equal(response.statusCode, 200);
      const body = response.json<{ token: string }>();
      assert.equal(typeof body.token, 'string');
    });

    it('returns 400 when role is invalid', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/auth/token',
        payload: { sub: 'user-1', role: 'superuser' },
      });
      assert.equal(response.statusCode, 400);
    });

    it('returns 400 when body is missing required fields', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/auth/token',
        payload: { sub: 'user-1' },
      });
      assert.equal(response.statusCode, 400);
    });
  });

  describe('JWT token validity', () => {
    it('issued token can authenticate a protected route', async () => {
      const tokenRes = await app.inject({
        method: 'POST',
        url: '/auth/token',
        payload: { sub: 'agent-1', role: 'agent' },
      });
      const { token } = tokenRes.json<{ token: string }>();

      const protectedRes = await app.inject({
        method: 'GET',
        url: '/customers/c1',
        headers: { authorization: `Bearer ${token}` },
      });
      assert.equal(protectedRes.statusCode, 200);
    });

    it('tampered token is rejected with 401', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/customers/c1',
        headers: { authorization: 'Bearer this.is.not.valid' },
      });
      assert.equal(response.statusCode, 401);
    });
  });
});
