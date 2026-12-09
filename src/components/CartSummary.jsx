import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';

export default function CartSummary({ totalCount, totalPrice, onClear }) {
  return (
    <aside className="summary">
      <h2>Summary</h2>
      <div className="summary__row">
        <span>Items</span>
        <span>{totalCount}</span>
      </div>
      <div className="summary__row summary__total">
        <span>Total</span>
        <span>{formatPrice(totalPrice)}</span>
      </div>
      <Link to="/checkout" className="btn btn--primary btn--block">
        Checkout
      </Link>
      <button className="btn btn--ghost btn--block" onClick={onClear}>
        Clear cart
      </button>
    </aside>
  );
}
