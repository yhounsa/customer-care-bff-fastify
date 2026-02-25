import { NotFoundError, ConflictError } from '../../utils/errors.js';
import type { OrderRepository } from './repository.js';
import type { Order, OrderStatus } from '../../types/domain.js';

const UNCANCELLABLE_STATUSES = new Set<OrderStatus>(['cancelled', 'delivered']);

export class OrderService {
  constructor(private readonly orders: OrderRepository) {}

  cancelOrder(id: string): Order {
    const order = this.orders.findById(id);
    if (!order) {
      throw new NotFoundError('Order', id);
    }
    if (UNCANCELLABLE_STATUSES.has(order.status)) {
      throw new ConflictError(`Order '${id}' cannot be cancelled (status: ${order.status})`);
    }
    return this.orders.save({ ...order, status: 'cancelled' });
  }
}
