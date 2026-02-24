import { NotFoundError } from '../../utils/errors.js';
import type { CustomerRepository } from './repository.js';
import type { OrderRepository } from '../orders/repository.js';
import type { Customer, Order } from '../../types/domain.js';

export class CustomerService {
  constructor(
    private readonly customers: CustomerRepository,
    private readonly orders: OrderRepository,
  ) {}

  getCustomerById(id: string): Customer {
    const customer = this.customers.findById(id);
    if (!customer) {
      throw new NotFoundError('Customer', id);
    }
    return customer;
  }

  getOrdersByCustomerId(customerId: string): Order[] {
    this.getCustomerById(customerId);
    return this.orders.findByCustomerId(customerId);
  }
}
