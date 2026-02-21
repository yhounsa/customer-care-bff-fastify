import { InMemoryCustomerRepository } from './modules/customers/repository.js';
import { InMemoryOrderRepository } from './modules/orders/repository.js';
import { CustomerService } from './modules/customers/service.js';
import { OrderService } from './modules/orders/service.js';

const customerRepository = new InMemoryCustomerRepository();
const orderRepository = new InMemoryOrderRepository();

export const customerService = new CustomerService(customerRepository, orderRepository);
export const orderService = new OrderService(orderRepository);
