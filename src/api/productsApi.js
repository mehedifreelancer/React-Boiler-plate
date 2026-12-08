import { apiGet } from './client';

// Only the fields the UI uses — keeps Redux DevTools readable.
const PRODUCT_FIELDS = 'id,title,description,price,discountPercentage,rating,stock,brand,category,thumbnail,images';

/**
 * Product shape used everywhere in the app:
 * { id, title, description, price, discountPercentage, rating, stock,
 *   brand, category, thumbnail, images: string[] }
 */

// GET /products → { products, total, skip, limit }
export function getProducts({ limit = 30, skip = 0 } = {}) {
  return apiGet('/products', { limit, skip, select: PRODUCT_FIELDS });
}

// GET /products/search?q= → { products, total, skip, limit }
export function searchProducts(query, { limit = 30 } = {}) {
  return apiGet('/products/search', { q: query, limit, select: PRODUCT_FIELDS });
}

// GET /products/:id → product
export function getProductById(id) {
  return apiGet(`/products/${id}`);
}

// Simulate a slow network while practising loading states, e.g.
//   await delay(1500); return getProducts();
export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
