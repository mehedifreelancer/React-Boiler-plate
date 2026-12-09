// Derived data for the checkout page. Later this is a perfect fit for
// createSelector: inputs = cart items + chosen delivery method.

export const DELIVERY_OPTIONS = [
  { value: 'standard', label: 'Standard', note: '3–5 days', fee: 0 },
  { value: 'express', label: 'Express', note: '1–2 days', fee: 9.99 },
];

export const PAYMENT_OPTIONS = [
  { value: 'cod', label: 'Cash on delivery' },
  { value: 'card', label: 'Card (demo, no real payment)' },
];

export function calcOrderTotals(items, deliveryMethod = 'standard') {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = items.length === 0
    ? 0
    : DELIVERY_OPTIONS.find((o) => o.value === deliveryMethod)?.fee ?? 0;
  return { itemCount, subtotal, shipping, total: subtotal + shipping };
}
