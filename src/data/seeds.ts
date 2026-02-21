import type { Customer, Order } from '../types/domain.js';

export const customers: Customer[] = [
  {
    id: 'c1',
    name: 'Alice Martin',
    email: 'alice@example.com',
    phone: '+33600000001',
    createdAt: '2024-01-10T08:00:00.000Z',
  },
  {
    id: 'c2',
    name: 'Bob Dupont',
    email: 'bob@example.com',
    phone: '+33600000002',
    createdAt: '2024-02-15T09:30:00.000Z',
  },
];

export const orders: Order[] = [
  {
    id: 'o1',
    customerId: 'c1',
    status: 'shipped',
    items: [
      { productId: 'p1', name: 'Widget A', quantity: 2, price: 19.99 },
      { productId: 'p2', name: 'Widget B', quantity: 1, price: 49.99 },
    ],
    total: 89.97,
    createdAt: '2024-03-01T10:00:00.000Z',
  },
  {
    id: 'o2',
    customerId: 'c1',
    status: 'pending',
    items: [{ productId: 'p3', name: 'Gadget X', quantity: 1, price: 149.0 }],
    total: 149.0,
    createdAt: '2024-03-20T14:00:00.000Z',
  },
  {
    id: 'o3',
    customerId: 'c2',
    status: 'delivered',
    items: [{ productId: 'p1', name: 'Widget A', quantity: 3, price: 19.99 }],
    total: 59.97,
    createdAt: '2024-02-28T11:00:00.000Z',
  },
];
