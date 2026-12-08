/**
 * Cart state, shared by Header (badge), ProductPage and CartPage.
 *
 * Contract:
 *   useCart() → {
 *     items: CartItem[],          // { id, title, price, thumbnail, quantity, stock }
 *     totalCount: number,         // sum of quantities (header badge)
 *     totalPrice: number,         // sum of price * quantity
 *     addToCart(product, quantity = 1),
 *     removeFromCart(id),
 *     updateQuantity(id, quantity),
 *     clearCart(),
 *   }
 *
 * ─────────────────────────────────────────────────────────────
 * BOILERPLATE VERSION: a stub. Nothing is stored, so the cart stays empty.
 * (A shared cart without Redux would need Context — which we avoid on purpose.)
 *
 * TODO (Stage 1, RTK): build store/slices/cartSlice.js, then here:
 *   const dispatch = useDispatch();
 *   const items = useSelector(selectCartItems);
 *   const totalCount = useSelector(selectCartCount);   // createSelector
 *   const totalPrice = useSelector(selectCartTotal);   // createSelector
 *   return { items, totalCount, totalPrice,
 *            addToCart: (product, quantity = 1) => dispatch(addToCart({ product, quantity })),
 *            ... };
 * ─────────────────────────────────────────────────────────────
 */

const todo = (name) => (...args) => {
  console.warn(`[useCart] ${name}() is not implemented yet — Stage 1 TODO.`, ...args);
};

export default function useCart() {
  return {
    items: [],
    totalCount: 0,
    totalPrice: 0,
    addToCart: todo('addToCart'),
    removeFromCart: todo('removeFromCart'),
    updateQuantity: todo('updateQuantity'),
    clearCart: todo('clearCart'),
  };
}
