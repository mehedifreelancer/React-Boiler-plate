import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';

// Read-only product listing for the checkout page.
export default function OrderSummary({ items, totals, children }) {
  return (
    <aside className="summary order">
      <h2>Order summary</h2>

      {items.length === 0 ? (
        <p className="muted order__empty">
          No products yet. <Link to="/">Browse products</Link>
        </p>
      ) : (
        <ul className="order__list">
          {items.map((item) => (
            <li key={item.id} className="order-item">
              <span className="order-item__thumb">
                <img src={item.thumbnail} alt={item.title} />
                <span className="order-item__qty">{item.quantity}</span>
              </span>
              <span className="order-item__info">
                <span className="order-item__title">{item.title}</span>
                <span className="muted">{formatPrice(item.price)} × {item.quantity}</span>
              </span>
              <span className="price">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="summary__row">
        <span>Subtotal ({totals.itemCount} items)</span>
        <span>{formatPrice(totals.subtotal)}</span>
      </div>
      <div className="summary__row">
        <span>Shipping</span>
        <span>{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</span>
      </div>
      <div className="summary__row summary__total">
        <span>Total</span>
        <span>{formatPrice(totals.total)}</span>
      </div>

      {children}
    </aside>
  );
}
