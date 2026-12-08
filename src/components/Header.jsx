import { Link, NavLink } from 'react-router-dom';
import useCart from '../hooks/useCart';

export default function Header() {
  const { totalCount } = useCart();

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="header__logo">
          🛒 Redux Shop
        </Link>
        <nav className="header__nav">
          <NavLink to="/" end>
            Products
          </NavLink>
          <NavLink to="/cart" className="header__cart">
            Cart
            <span className="badge" aria-label={`${totalCount} items in cart`}>
              {totalCount}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
