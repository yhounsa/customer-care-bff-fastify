import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import type { FastifyInstance } from 'fastify';
import { AppError } from './utils/errors.js';
import configPlugin from './plugins/config.js';
import loggerPlugin from './plugins/logger.js';
import authPlugin from './plugins/auth.js';
import swaggerPlugin from './plugins/swagger.js';
import customerRoutes from './modules/customers/routes.js';
import orderRoutes from './modules/orders/routes.js';

export async function buildApp(opts: { logger?: boolean | object } = {}): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: opts.logger ?? {
      level: process.env['LOG_LEVEL'] ?? 'info',
      transport:
        process.env['NODE_ENV'] !== 'production'
          ? { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss Z', ignore: 'pid,hostname' } }
          : undefined,
    },
    ajv: {
      customOptions: {
        removeAdditional: true,
        useDefaults: true,
        coerceTypes: true,
      },
    },
  });

  await fastify.register(configPlugin);
  await fastify.register(swaggerPlugin);
  await fastify.register(loggerPlugin);
  await fastify.register(authPlugin);
  await fastify.register(helmet, {
    contentSecurityPolicy: false,
  });

  fastify.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      request.log.warn({ err: error }, error.message);
      return reply.status(error.statusCode).send({
        statusCode: error.statusCode,
        code: error.code,
        message: error.message,
      });
    }

    const err = error as { statusCode?: number; message?: string };
    const message = err.message?.toLowerCase() ?? '';

    if (err.statusCode === 401 || message.includes('jwt') || message.includes('unauthorized')) {
      return reply.status(401).send({
        statusCode: 401,
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      });
    }

    request.log.error({ err: error }, 'unhandled error');
    return reply.status(err.statusCode ?? 500).send({
      statusCode: err.statusCode ?? 500,
      code: 'INTERNAL_ERROR',
      message: process.env['NODE_ENV'] === 'production' ? 'Internal server error' : (err.message ?? 'Unknown error'),
    });
  });

  fastify.get(
    '/health',
    {
      schema: {
        tags: ['Health'],
        response: {
          200: {
            type: 'object',
            properties: {
              status: { type: 'string' },
              uptime: { type: 'number' },
              timestamp: { type: 'string' },
            },
          },
        },
      },
    },
    async () => ({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    }),
  );

  fastify.post<{ Body: { sub: string; role: 'admin' | 'agent' } }>(
    '/auth/token',
    {
      schema: {
        tags: ['Auth'],
        description: 'Issue a JWT (dev helper).',
        body: {
          type: 'object',
          required: ['sub', 'role'],
          properties: {
            sub: { type: 'string', minLength: 1 },
            role: { type: 'string', enum: ['admin', 'agent'] },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: { token: { type: 'string' } },
          },
        },
      },
    },
    async (request) => {
      const { sub, role } = request.body;
      const token = await fastify.jwt.sign({ sub, role });
      return { token };
    },
  );

  await fastify.register(customerRoutes);
  await fastify.register(orderRoutes);

  return fastify;
}
