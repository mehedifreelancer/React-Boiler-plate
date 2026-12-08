import { Link } from 'react-router-dom';
import useCart from '../hooks/useCart';
import CartItem from '../components/CartItem';
import CartSummary from '../components/CartSummary';

export default function CartPage() {
  const { items, totalCount, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <section className="empty-state">
        <h1>Your cart is empty</h1>
        <p className="muted">Add some products and they will show up here.</p>
        <Link to="/" className="btn btn--primary">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h1>Cart</h1>
      <div className="cart">
        <ul className="cart__list">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onQuantityChange={updateQuantity}
              onRemove={removeFromCart}
            />
          ))}
        </ul>
        <CartSummary totalCount={totalCount} totalPrice={totalPrice} onClear={clearCart} />
      </div>
    </section>
  );
}
