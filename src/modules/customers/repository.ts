import type { Customer } from '../../types/domain.js';
import { customers as defaultSeed } from '../../data/seeds.js';

export interface CustomerRepository {
  findById(id: string): Customer | undefined;
  findAll(): Customer[];
}

export class InMemoryCustomerRepository implements CustomerRepository {
  private readonly store: Customer[];

  constructor(initialData: Customer[] = defaultSeed) {
    this.store = [...initialData];
  }

  findById(id: string): Customer | undefined {
    return this.store.find((c) => c.id === id);
  }

  findAll(): Customer[] {
    return [...this.store];
  }
}
