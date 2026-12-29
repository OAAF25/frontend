import { useEffect, useState } from 'react';
import { Star, Store, CheckCircle2, MessageCircle, PenTool } from 'lucide-react';
import Layout from '../components/Layout';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import CustomSelect from '../components/CustomSelect';
import useSEO from '../hooks/useSEO';

// Real brand logos (public-domain text-logo marks via Wikimedia Commons),
// not stand-in icons — each platform's own look is what makes the badge recognisable.
const PLATFORMS = [
  ['platform-meesho', '/images/brands/meesho.png', 'Meesho', 'Find our pouches on Meesho', null],
  ['platform-flipkart', '/images/brands/flipkart.svg', 'Flipkart', 'Find our pouches on Flipkart', null],
  ['platform-amazon', '/images/brands/amazon.svg', 'Amazon', 'Find our pouches on Amazon', null],
  ['platform-instagram-logo', '/images/brands/instagram.svg', '@oneaboveall.store', 'Follow for new designs & restocks', 'https://www.instagram.com/oneaboveall.store?hvrq=MWM2YzdiZHRteHh2eQ%3D%3D'],
];

const PRODUCT_OPTIONS = [
  'Royal Charm Keychain Trio', 'Floral Silk Keychain Set — 5 Shades', 'Ocean Bloom Keychain Pouch',
  'Classic Leather Pouch Collection', 'Dusk Rose Leather Pouch', 'Blossom & Champagne Duo',
  'Golden Hour Leather Pouch Set', 'Storage Envelope Clutch (Large)',
];

function initials(name) {
  return (name || '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
}

function Stars({ rating }) {
  return (
    <div className="stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className="ico-svg" fill={i < rating ? 'currentColor' : 'none'} />
      ))}
    </div>
  );
}

export default function Reviews() {
  useSEO({
    title: 'Customer Reviews',
    description: 'Read real customer reviews of ONE ABOVE ALL\'s handmade pouches — see why thousands of happy customers keep coming back.',
    path: '/reviews',
  });
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ rating: 0, name: '', product_name: PRODUCT_OPTIONS[0], review_text: '' });

  function load() {
    api.get('/reviews').then((r) => setReviews(r.data.reviews));
  }
  useEffect(load, []);

  const filtered = filter === 'all' ? reviews : reviews.filter((r) => r.rating === Number(filter));

  async function submitReview(e) {
    e.preventDefault();
    if (!form.rating || !form.name.trim() || !form.review_text.trim()) {
      alert('Please add a rating, your name and a review.');
      return;
    }
    if (!user) {
      alert('Please log in to post a review.');
      return;
    }
    await api.post('/reviews', form);
    setForm({ rating: 0, name: '', product_name: PRODUCT_OPTIONS[0], review_text: '' });
    load();
  }

  return (
    <Layout>
      <section className="section-pad-sm">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge lav"><Store className="ico-svg" /> Shop OAA anywhere</span>
            <h2 className="nowrap-heading">Also Find Us On</h2>
            <p>We're growing across platforms — follow or shop with us wherever you prefer.</p>
          </div>
          <div className="platform-grid">
            {PLATFORMS.map(([cls, logo, title, text, href], i) => (
              <a
                className={`platform-card ${cls} reveal`}
                style={{ '--i': i }}
                href={href || '#'}
                target={href ? '_blank' : undefined}
                rel={href ? 'noopener noreferrer' : undefined}
                title={href ? title : `${title} store link coming soon`}
                key={title}
              >
                <div className="ico brand-logo"><img src={logo} alt={`${title} logo`} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </a>
            ))}
          </div>

          <div className="review-filter reveal" style={{ marginTop: 56 }}>
            {['all', '5', '4', '3', '2', '1'].map((f) => (
              <button key={f} className={`filter-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All Reviews' : `${f} Star${f === '1' ? '' : 's'}`}
              </button>
            ))}
          </div>

          <div className="review-grid">
            {filtered.map((r) => (
              <div className="review-card reveal in" key={r.id}>
                <div className="top">
                  <Stars rating={r.rating} />
                  {!!r.is_verified && <span className="verified"><CheckCircle2 className="ico-svg" /> Verified</span>}
                </div>
                <p className="text">{r.review_text}</p>
                <div className="bywho">
                  <div className="avatar">{initials(r.name)}</div>
                  <div><strong>{r.name}</strong><span>{r.product_name} · {new Date(r.created_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span></div>
                </div>
              </div>
            ))}
            {!filtered.length && (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                <MessageCircle className="ico-svg" />
                <p>No reviews with this rating yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream-soft">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge peach"><PenTool className="ico-svg" /> Your turn</span>
            <h2 className="nowrap-heading">Leave a Review</h2>
            <p>Tell other customers how your OAA pouch is holding up.</p>
          </div>
          <div className="form-card reveal" style={{ maxWidth: 620, margin: '0 auto' }}>
            <form onSubmit={submitReview}>
              <div className="form-field full" style={{ marginBottom: 24 }}>
                <label>Your Rating *</label>
                <div className="star-picker">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={i < form.rating ? 'ico-svg active' : 'ico-svg'}
                      fill={i < form.rating ? 'currentColor' : 'none'}
                      onClick={() => setForm({ ...form, rating: i + 1 })}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label>Your Name *</label>
                <input type="text" placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Product</label>
                <CustomSelect
                  value={form.product_name} onChange={(v) => setForm({ ...form, product_name: v })}
                  options={PRODUCT_OPTIONS.map((p) => [p, p])}
                />
              </div>
              <div className="form-field full">
                <label>Your Review *</label>
                <textarea placeholder="Share your experience with this pouch..." required value={form.review_text} onChange={(e) => setForm({ ...form, review_text: e.target.value })}></textarea>
              </div>
              <button type="submit" className="btn btn-primary btn-block">Post My Review</button>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}
