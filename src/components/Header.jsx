import { Link, NavLink } from 'react-router-dom';
import { useSelector } from "react-redux";

export default function Header() {
    const cartedValue = useSelector((state) => state.initialCount);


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
            <span className="badge" aria-label={`${cartedValue} items in cart`}>
              {cartedValue}
            </span>
          </NavLink>
          <NavLink to="/signin" className="header__signin">
            Sign in
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
