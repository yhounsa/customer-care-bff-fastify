import { orderResponseSchema } from '../orders/schema.js';

export const customerIdParamsSchema = {
  type: 'object',
  required: ['id'],
  properties: {
    id: { type: 'string', minLength: 1 },
  },
} as const;

const customerResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string' },
    phone: { type: 'string' },
    createdAt: { type: 'string' },
  },
};

export const getCustomerSchema = {
  tags: ['Customers'],
  security: [{ bearerAuth: [] }],
  params: customerIdParamsSchema,
  response: {
    200: customerResponseSchema,
  },
};

export const getCustomerOrdersSchema = {
  tags: ['Customers'],
  security: [{ bearerAuth: [] }],
  params: customerIdParamsSchema,
  response: {
    200: {
      type: 'array',
      items: orderResponseSchema,
    },
  },
};
