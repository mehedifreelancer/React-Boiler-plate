import { useState } from 'react';
import useProducts from '../hooks/useProducts';
import useCart from '../hooks/useCart';
import SearchBar from '../components/SearchBar';
import ProductGrid from '../components/ProductGrid';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function HomePage() {
  // Search text is UI state, so local useState is fine here.
  const [search, setSearch] = useState('');
  const { products, status, error } = useProducts({ search });
  const { addToCart } = useCart();

  return (
    <section>
      <div className="page-head">
        <h1>Products</h1>
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {status === 'loading' && <Loader label="Loading products…" />}
      {status === 'failed' && <ErrorMessage message={error} />}
      {status === 'succeeded' && (
        <ProductGrid products={products} onAddToCart={(product) => addToCart(product, 1)} />
      )}
    </section>
  );
}
