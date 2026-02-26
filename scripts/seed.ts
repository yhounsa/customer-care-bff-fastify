import { customers, orders } from '../src/data/seeds.js';

console.log('\n=== Customer Care BFF — Seed Data ===\n');

console.log(`Customers (${customers.length}):`);
for (const c of customers) {
  console.log(`  [${c.id}] ${c.name} <${c.email}>`);
}

console.log(`\nOrders (${orders.length}):`);
for (const o of orders) {
  console.log(`  [${o.id}] customer=${o.customerId}  status=${o.status}  total=${o.total}`);
}

console.log('\nTest credentials:');
console.log('  Admin  → { "sub": "admin-1", "role": "admin" }');
console.log('  Agent  → { "sub": "agent-1", "role": "agent" }');
console.log('\nPost to POST /auth/token with the payload above to get a JWT.\n');
