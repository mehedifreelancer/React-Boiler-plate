import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useProduct from '../hooks/useProduct';
import useCart from '../hooks/useCart';
import QuantityControl from '../components/QuantityControl';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';
import { formatPrice } from '../utils/format';
import { incrementCountAction } from '../redux/reducers/cartReducer';
import { useDispatch } from 'react-redux';

export default function ProductPage() {
  const { id } = useParams();
  const { product, status, error } = useProduct(id);
  const { items, addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (status === 'idle' || status === 'loading') return <Loader label="Loading product…" />;
  if (status === 'failed') return <ErrorMessage message={error} />;
  if (!product) return null;

  const inCart = items.find((item) => item.id === product.id)?.quantity ?? 0;
  const images = product.images?.length ? product.images : [product.thumbnail];
  const outOfStock = product.stock <= 0;

  const dispatch = useDispatch();

  return (
    <section>
      <Link to="/" className="back-link">
        ← Back to products
      </Link>

      <div className="product">
        <div className="product__gallery">
          <img className="product__image" src={images[activeImage] ?? images[0]} alt={product.title} />
          {images.length > 1 && (
            <div className="product__thumbs">
              {images.map((src, i) => (
                <button
                  key={src}
                  className={i === activeImage ? 'thumb thumb--active' : 'thumb'}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={src} alt={`${product.title} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product__info">
          <span className="card__category">
            {product.brand ? `${product.brand} · ` : ''}
            {product.category}
          </span>
          <h1>{product.title}</h1>
          <div className="card__meta">
            <span className="price price--lg">{formatPrice(product.price)}</span>
            <span className="rating">★ {product.rating?.toFixed(1)}</span>
          </div>
          <p className="muted">{product.description}</p>
          <p className={outOfStock ? 'stock stock--out' : 'stock'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </p>

          <div className="product__actions">
            <QuantityControl value={quantity} max={product.stock} onChange={setQuantity} />
            <button
              className="btn btn--primary"
              disabled={outOfStock}
              onClick={() => dispatch(incrementCountAction())}
            >
              Add to cart
            </button>
          </div>
          {inCart > 0 && <p className="muted">Already in cart: {inCart}</p>}
        </div>
      </div>
    </section>
  );
}

