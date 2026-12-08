import ProductCard from './ProductCard';

export default function ProductGrid({ products, onAddToCart }) {
  if (products.length === 0) {
    return <p className="empty">No products found.</p>;
  }
  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}
