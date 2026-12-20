import { useState } from 'react';
import { Star, StarHalf, Check, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useQuickView } from '../context/QuickViewContext';
import { useToast } from '../context/ToastContext';

function Stars({ rating }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const stars = [];
  for (let i = 0; i < full; i++) stars.push(<Star key={`f${i}`} className="ico-svg" fill="currentColor" />);
  if (half) stars.push(<StarHalf key="half" className="ico-svg" fill="currentColor" />);
  for (let i = full + (half ? 1 : 0); i < 5; i++) stars.push(<Star key={`e${i}`} className="ico-svg" fill="none" />);
  return <>{stars}</>;
}

// Same 4-colour cycle as .product-grid[data-grid="featured"] .product-card:nth-child(4n+N)
// in style.css — applied inline here too so the "Loved by you" row's pastel
// backgrounds are guaranteed regardless of how the cascade resolves.
const FEATURED_BG = ['var(--lav-a)', 'var(--mint-a)', 'var(--sky-a)', 'var(--peach-a)'];

/** Same `.product-card` markup/classes as the demo's main.js productCardHTML() — opens the quick-view modal, same as the demo, instead of navigating away. */
export default function ProductCard({ product, index }) {
  const { addToCart } = useCart();
  const { open } = useQuickView();
  const { showToast } = useToast();
  const [added, setAdded] = useState(false);
  const featuredStyle = typeof index === 'number' ? { background: FEATURED_BG[index % 4] } : undefined;

  function handleAddToCart(e) {
    e.stopPropagation();
    addToCart({ ...product, size: product.size });
    showToast(`${product.name} added to cart`, 'fa-cart-shopping');
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="product-card" style={featuredStyle} onClick={() => open(product)}>
      <div className="product-media">
        {product.badge_tag && product.badge_tag !== 'None' && (
          <span className={`product-tag${product.badge_tag === 'Bestseller' ? ' bestseller' : ''}`}>{product.badge_tag}</span>
        )}
        <img src={product.image_url || '/images/placeholder.jpeg'} alt={product.name} loading="lazy" />
      </div>
      <div className="product-info">
        <span className="product-cat">{product.category_title || ''}</span>
        <h3>{product.name}</h3>
        <div className="product-stars">
          <Stars rating={Number(product.rating) || 0} /> <span style={{ color: 'var(--ink-faint)', marginLeft: 4 }}>({product.reviews_count || 0})</span>
        </div>
        <div className="product-price-row">
          <span className="product-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          {product.bulk_price && <span className="product-bulk">from ₹{Number(product.bulk_price).toLocaleString('en-IN')} in bulk</span>}
        </div>
        <div className="product-actions">
          <button className={`add-cart-btn add-cart-btn-full${added ? ' added' : ''}`} onClick={handleAddToCart}>
            {added ? <Check className="ico-svg" /> : <ShoppingCart className="ico-svg" />} {added ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
