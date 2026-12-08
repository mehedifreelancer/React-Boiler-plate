import { Link } from 'react-router-dom';
import QuantityControl from './QuantityControl';
import { formatPrice } from '../utils/format';

export default function CartItem({ item, onQuantityChange, onRemove }) {
  return (
    <li className="cart-item">
      <img src={item.thumbnail} alt={item.title} />
      <div className="cart-item__info">
        <Link to={`/products/${item.id}`} className="cart-item__title">
          {item.title}
        </Link>
        <span className="muted">{formatPrice(item.price)} each</span>
      </div>
      <QuantityControl
        value={item.quantity}
        max={item.stock}
        onChange={(qty) => onQuantityChange(item.id, qty)}
      />
      <span className="price cart-item__total">{formatPrice(item.price * item.quantity)}</span>
      <button className="btn btn--ghost" onClick={() => onRemove(item.id)} aria-label="Remove item">
        ✕
      </button>
    </li>
  );
}
