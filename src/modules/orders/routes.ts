import type { FastifyInstance } from 'fastify';
import { orderService } from '../../container.js';
import { cancelOrderSchema } from './schema.js';

export default async function orderRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post<{ Params: { id: string } }>(
    '/orders/:id/cancel',
    {
      schema: cancelOrderSchema,
      preHandler: [fastify.authorizeAdmin],
    },
    async (request) => {
      return orderService.cancelOrder(request.params.id);
    },
  );
}
