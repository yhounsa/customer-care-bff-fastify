import fp from 'fastify-plugin';
import type { FastifyInstance } from 'fastify';

export default fp(async function loggerPlugin(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (request) => {
    request.log.info({ method: request.method, url: request.url, requestId: request.id }, 'incoming request');
  });
});
