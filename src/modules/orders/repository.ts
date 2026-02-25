import type { Order } from '../../types/domain.js';
import { orders as defaultSeed } from '../../data/seeds.js';

export interface OrderRepository {
  findById(id: string): Order | undefined;
  findByCustomerId(customerId: string): Order[];
  save(order: Order): Order;
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly store: Order[];

  constructor(initialData: Order[] = defaultSeed) {
    this.store = initialData.map((o) => structuredClone(o));
  }

  findById(id: string): Order | undefined {
    return this.store.find((o) => o.id === id);
  }

  findByCustomerId(customerId: string): Order[] {
    return this.store.filter((o) => o.customerId === customerId);
  }

  save(order: Order): Order {
    const index = this.store.findIndex((o) => o.id === order.id);
    if (index === -1) {
      this.store.push(order);
    } else {
      this.store[index] = order;
    }
    return order;
  }
}
