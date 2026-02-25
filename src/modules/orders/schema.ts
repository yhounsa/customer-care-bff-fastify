export const orderIdParamsSchema = {
  type: 'object',
  required: ['id'],
  properties: {
    id: { type: 'string', minLength: 1 },
  },
} as const;

export const orderItemSchema = {
  type: 'object',
  properties: {
    productId: { type: 'string' },
    name: { type: 'string' },
    quantity: { type: 'integer' },
    price: { type: 'number' },
  },
};

export const orderResponseSchema = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    customerId: { type: 'string' },
    status: { type: 'string' },
    items: { type: 'array', items: orderItemSchema },
    total: { type: 'number' },
    createdAt: { type: 'string' },
  },
};

export const cancelOrderSchema = {
  tags: ['Orders'],
  security: [{ bearerAuth: [] }],
  params: orderIdParamsSchema,
  response: {
    200: orderResponseSchema,
  },
};
