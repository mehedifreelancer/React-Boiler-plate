import { apiPost } from './client';

/**
 * Place an order. DummyJSON's /carts/add calculates totals and returns
 * { id, products, total, discountedTotal, userId, totalProducts, totalQuantity }.
 * The shipping details are not stored by DummyJSON — keep them in your own state.
 */
export function createOrder({ items, userId = 1 }) {
  return apiPost('/carts/add', {
    userId,
    products: items.map(({ id, quantity }) => ({ id, quantity })),
  });
}
