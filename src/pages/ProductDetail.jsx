import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, StarHalf, RotateCcw, Minus, Plus, ShoppingCart } from 'lucide-react';
import api from '../api/client';
import Layout from '../components/Layout';
import { useCart } from '../context/CartContext';
import useSEO from '../hooks/useSEO';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://oneaboveall.in';
// Seed products store a path relative to the frontend's own /public/images;
// admin-uploaded ones already come back as a full backend URL from the
// upload API — this normalises either into an absolute URL for OG/JSON-LD.
const absoluteUrl = (src) => (src?.startsWith('http') ? src : `${SITE_URL}${src || ''}`);

function Stars({ rating }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  const stars = [];
  for (let i = 0; i < full; i++) stars.push(<Star key={`f${i}`} className="ico-svg" fill="currentColor" />);
  if (half) stars.push(<StarHalf key="half" className="ico-svg" fill="currentColor" />);
  for (let i = full + (half ? 1 : 0); i < 5; i++) stars.push(<Star key={`e${i}`} className="ico-svg" fill="none" />);
  return <>{stars}</>;
}

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    api.get(`/products/${id}`).then((r) => {
      setProduct(r.data.product);
      const sizes = JSON.parse(r.data.product.sizes || '[]');
      setSize(sizes[0] || r.data.product.size);
    });
  }, [id]);

  useSEO(product ? {
    title: product.name,
    description: product.description || `${product.name} — handmade pouch from ONE ABOVE ALL, starting at ₹${Number(product.price).toLocaleString('en-IN')}.`,
    image: absoluteUrl(product.image_url),
    path: `/product/${product.id}`,
    type: 'product',
    jsonLd: {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: product.name,
      description: product.description,
      image: absoluteUrl(product.image_url),
      brand: { '@type': 'Brand', name: 'ONE ABOVE ALL' },
      ...(product.reviews_count > 0 && {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: product.reviews_count,
        },
      }),
      offers: {
        '@type': 'Offer',
        url: `${SITE_URL}/product/${product.id}`,
        priceCurrency: 'INR',
        price: product.price,
        availability: product.is_hidden ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      },
    },
  } : { noindex: true, title: 'Loading…' });

  if (!product) return <Layout><div className="container section-pad">Loading…</div></Layout>;

  const sizes = JSON.parse(product.sizes || '[]');

  return (
    <Layout>
      <section className="section-pad">
        <div className="container modal-info" style={{ maxWidth: 820 }}>
          <img src={product.image_url} alt={product.name} style={{ width: '100%', borderRadius: 16, marginBottom: 20 }} />
          <span className="product-cat">{product.category_title}</span>
          <h2>{product.name}</h2>
          <div className="product-stars">
            <Stars rating={Number(product.rating) || 0} /> <span style={{ color: 'var(--ink-faint)', marginLeft: 4 }}>({product.reviews_count || 0})</span>
          </div>
          <p className="desc">{product.description}</p>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)' }}><strong>Colour:</strong> {product.color_label}</p>
          {sizes.length > 1 && (
            <div className="modal-size-row">
              <strong>Size:</strong>
              <div className="size-pills">
                {sizes.map((s) => (
                  <button key={s} type="button" className={`size-pill${s === size ? ' active' : ''}`} onClick={() => setSize(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          <div className="product-price-row">
            <span className="product-price">₹{Number(product.price).toLocaleString('en-IN')}</span>
          </div>
          {product.bulk_price && <p className="product-bulk">from ₹{Number(product.bulk_price).toLocaleString('en-IN')} in bulk</p>}
          <div className="policy-note">
            <RotateCcw className="ico-svg" />
            <span>7-day return &amp; exchange on damaged, defective or incorrect items. <Link to="/return-policy">See full policy</Link></span>
          </div>
          <div className="modal-qty">
            <div className="qty-stepper">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="ico-svg" /></button>
              <input type="number" value={qty} min={1} readOnly />
              <button onClick={() => setQty((q) => q + 1)}><Plus className="ico-svg" /></button>
            </div>
          </div>
          <button className="btn btn-primary btn-block" onClick={() => addToCart({ ...product, size }, qty)}>
            <ShoppingCart className="ico-svg" /> Add to Cart
          </button>
        </div>
      </section>
    </Layout>
  );
}
