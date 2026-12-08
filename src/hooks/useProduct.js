import { useEffect, useState } from 'react';
import { getProductById } from '../api/productsApi';

/**
 * Single product for the Product page.
 *
 * Contract:
 *   useProduct(id) → { product: Product | null, status, error }
 *
 * ─────────────────────────────────────────────────────────────
 * BOILERPLATE VERSION: plain useState + useEffect (no Redux).
 *
 * TODO (Stage 2, thunk): dispatch(fetchProductById(id)) and read
 *   state.products.selected / detailStatus / detailError with useSelector.
 *   Bonus: if the product is already in state.products.items, show it
 *   instantly (use the `condition` option of createAsyncThunk).
 *
 * TODO (Stage 3, saga): dispatch(productDetailRequested(id)),
 *   handled by takeLatest in productsSaga.
 * ─────────────────────────────────────────────────────────────
 */
export default function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');
      setError(null);
      try {
        const data = await getProductById(id);
        if (!cancelled) {
          setProduct(data);
          setStatus('succeeded');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setStatus('failed');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { product, status, error };
}
