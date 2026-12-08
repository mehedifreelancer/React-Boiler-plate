import { useEffect, useState } from 'react';
import { getProducts, searchProducts } from '../api/productsApi';

/**
 * Product list for the Home page.
 *
 * Contract (keep this the same in every stage — the UI depends on it):
 *   useProducts({ search }) → { products: Product[], status, error }
 *   status: 'idle' | 'loading' | 'succeeded' | 'failed'
 *
 * ─────────────────────────────────────────────────────────────
 * BOILERPLATE VERSION: plain useState + useEffect (no Redux).
 *
 * TODO (Stage 2, thunk): replace the body with
 *   const dispatch = useDispatch();
 *   const { items, status, error } = useSelector(selectProductsState);
 *   useEffect(() => { dispatch(fetchProducts({ search })) }, [dispatch, search]);
 *
 * TODO (Stage 3, saga): same, but dispatch a plain action
 *   dispatch(productsRequested({ search }))  — the saga does the fetching
 *   and the debounce, so remove the setTimeout below.
 * ─────────────────────────────────────────────────────────────
 */
export default function useProducts({ search = '' } = {}) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const query = search.trim();

    // small debounce so typing does not fire a request per key
    const timer = setTimeout(async () => {
      setStatus('loading');
      setError(null);
      try {
        const data = query ? await searchProducts(query) : await getProducts();
        if (!cancelled) {
          setProducts(data.products);
          setStatus('succeeded');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setStatus('failed');
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  return { products, status, error };
}
