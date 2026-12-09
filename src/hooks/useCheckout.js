/**
 * Placing an order from the Checkout page.
 *
 * Contract:
 *   useCheckout() → {
 *     status: 'idle' | 'loading' | 'succeeded' | 'failed',
 *     error: string | null,
 *     order: Order | null,        // { id, total, totalProducts, totalQuantity } from api/ordersApi.js
 *     placeOrder({ items, shipping, deliveryMethod, paymentMethod, totals }),
 *     resetCheckout(),
 *   }
 *
 * ─────────────────────────────────────────────────────────────
 * BOILERPLATE VERSION: a stub. Orders are never placed.
 *
 * TODO (Redux): a `checkout` reducer/slice with { status, error, order }.
 *   - placeOrder: async → createOrder({ items }) → on success also dispatch clearCart()
 *   - Double click on "Place order" must send only ONE request
 *     (thunk: check status === 'loading' / `condition`; saga: takeLeading)
 *   - resetCheckout: plain action, back to { status: 'idle', order: null, error: null }
 * ─────────────────────────────────────────────────────────────
 */

const todo = (name) => (...args) => {
  console.warn(`[useCheckout] ${name}() is not implemented yet — Redux TODO.`, ...args);
  return Promise.resolve();
};

export default function useCheckout() {
  return {
    status: 'idle',
    error: null,
    order: null,
    placeOrder: todo('placeOrder'),
    resetCheckout: todo('resetCheckout'),
  };
}
