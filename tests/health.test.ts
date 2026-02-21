import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { FastifyInstance } from 'fastify';

process.env['JWT_SECRET'] = 'test-secret';
process.env['PORT'] = '3001';
process.env['HOST'] = '127.0.0.1';
process.env['NODE_ENV'] = 'test';
process.env['LOG_LEVEL'] = 'silent';

const { buildApp } = await import('../src/app.js');

describe('GET /health', () => {
  let app: FastifyInstance;

  before(async () => {
    app = await buildApp({ logger: false });
    await app.ready();
  });

  after(async () => {
    await app.close();
  });

  it('returns 200 with correct shape', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });
    assert.equal(response.statusCode, 200);
    const body = response.json<{ status: string; uptime: number; timestamp: string }>();
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.uptime, 'number');
    assert.equal(typeof body.timestamp, 'string');
  });
});
