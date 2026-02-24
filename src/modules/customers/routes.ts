import type { FastifyInstance } from 'fastify';
import { customerService } from '../../container.js';
import { getCustomerSchema, getCustomerOrdersSchema } from './schema.js';

export default async function customerRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.get<{ Params: { id: string } }>(
    '/customers/:id',
    {
      schema: getCustomerSchema,
      preHandler: [fastify.authenticate],
    },
    async (request) => {
      return customerService.getCustomerById(request.params.id);
    },
  );

  fastify.get<{ Params: { id: string } }>(
    '/customers/:id/orders',
    {
      schema: getCustomerOrdersSchema,
      preHandler: [fastify.authenticate],
    },
    async (request) => {
      return customerService.getOrdersByCustomerId(request.params.id);
    },
  );
}
