import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';
import { incrementCountAction } from '../redux/reducers/cartReducer';
import { useDispatch } from 'react-redux';

export default function ProductCard({ product, onAddToCart }) {
  const dispatch = useDispatch();  
  return (
    <article className="card">
      <Link to={`/products/${product.id}`} className="card__image">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
      </Link>
      <div className="card__body">
        <span className="card__category">{product.category}</span>
        <Link to={`/products/${product.id}`} className="card__title">
          {product.title}
        </Link>
        <div className="card__meta">
          <span className="price">{formatPrice(product.price)}</span>
          <span className="rating">★ {product.rating?.toFixed(1)}</span>
        </div>
        <button className="btn btn--primary" onClick={() => dispatch(incrementCountAction())}>
          Add to cart
        </button>
      </div>
    </article>
  );
}
