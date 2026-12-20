import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Star, StarHalf, RotateCcw, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useQuickView } from '../context/QuickViewContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import useScrollLock from '../hooks/useScrollLock';

function Stars({ rating }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const stars = [];
  for (let i = 0; i < full; i++) stars.push(<Star key={`f${i}`} className="ico-svg" fill="currentColor" />);
  if (half) stars.push(<StarHalf key="half" className="ico-svg" fill="currentColor" />);
  for (let i = full + (half ? 1 : 0); i < 5; i++) stars.push(<Star key={`e${i}`} className="ico-svg" fill="none" />);
  return <>{stars}</>;
}

export default function QuickViewModal() {
  const { product: p, close } = useQuickView();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  useScrollLock(!!p);

  useEffect(() => {
    if (p) {
      const sizes = JSON.parse(p.sizes || '[]');
      setSize(sizes[0] || p.size);
      setQty(1);
      setActiveImg(0);
    }
  }, [p]);

  useEffect(() => {
    if (!p) return;
    const gallery = JSON.parse(p.gallery || '[]');
    const totalImages = [p.image_url, ...gallery].filter((url, i, arr) => url && arr.indexOf(url) === i).length;
    if (totalImages < 2) return;
    const timer = setInterval(() => setActiveImg((i) => (i + 1) % totalImages), 4500);
    return () => clearInterval(timer);
  }, [p, activeImg === 0]);

  if (!p) return null;

  const gallery = JSON.parse(p.gallery || '[]');
  // Main product image always shows first, then the gallery — previously
  // any gallery images silently replaced the main image instead of adding
  // to it, so admin-uploaded photos could go "missing" from the carousel.
  const images = [p.image_url, ...gallery].filter((url, i, arr) => url && arr.indexOf(url) === i);
  const sizes = JSON.parse(p.sizes || '[]');

  function handleAddToCart() {
    addToCart({ ...p, size }, qty);
    showToast(`${p.name} added to cart`, 'fa-cart-shopping');
    close();
  }

  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="modal-box">
        <button className="modal-close" aria-label="Close" onClick={close}><X className="ico-svg" /></button>
        <div className="modal-media-col">
          <div className="modal-media"><img src={images[activeImg]} alt={p.name} /></div>
          {images.length > 1 && (
            <div className="modal-thumbs">
              {images.map((src, i) => (
                <button type="button" key={src} className={i === activeImg ? 'active' : ''} onClick={() => setActiveImg(i)}>
                  <img src={src} alt={`${p.name} view ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="modal-detail">
          <div className="modal-detail-scroll">
            <span className="product-cat">{p.category_title} · {p.size}</span>
            <h2>{p.name}</h2>
            <div className="product-stars">
              <Stars rating={Number(p.rating) || 0} /> <span style={{ color: 'var(--ink-faint)', fontSize: '.78rem', marginLeft: 6 }}>{p.rating} ({p.reviews_count} reviews)</span>
            </div>
            <p className="desc">{p.description}</p>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}><strong>Colour:</strong> <span>{p.color_label}</span></p>
            {sizes.length > 1 && (
              <div className="modal-size-row">
                <strong>Size:</strong>
                <div className="size-pills">
                  {sizes.map((s) => (
                    <button type="button" key={s} className={`size-pill${s === size ? ' active' : ''}`} onClick={() => setSize(s)}>{s}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="product-price-row">
              <span className="product-price">₹{Number(p.price).toLocaleString('en-IN')} / pc</span>
            </div>
            {p.bulk_price && <p className="product-bulk">Bulk from ₹{Number(p.bulk_price).toLocaleString('en-IN')} / pc (50+ pcs)</p>}
            <div className="policy-note">
              <RotateCcw className="ico-svg" />
              <span>7-day return &amp; exchange on damaged, defective or incorrect items. <Link to="/return-policy" onClick={close}>See full policy</Link></span>
            </div>
          </div>
          <div className="modal-footer">
            <div className="qty-stepper">
              <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="ico-svg" /></button>
              <input type="number" value={qty} min={1} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))} />
              <button aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}><Plus className="ico-svg" /></button>
            </div>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddToCart}>
              <ShoppingCart className="ico-svg" /> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
