import { useEffect, useState } from 'react';
import api from '../../../api/client';
import CustomSelect from '../../../components/CustomSelect';
import Pagination from '../../../components/Pagination';
import { useToast } from '../../../context/ToastContext';

const PER_PAGE = 8;

function Stars({ rating }) {
  const stars = [];
  for (let i = 0; i < 5; i++) stars.push(<i key={i} className={`fa-${i < rating ? 'solid' : 'regular'} fa-star`}></i>);
  return <>{stars}</>;
}

export default function ReviewsPanel() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ name: '', product_name: '', rating: 5, review_text: '' });
  const [page, setPage] = useState(1);
  const { showToast } = useToast();

  function load() {
    api.get('/reviews').then((r) => setReviews(r.data.reviews));
  }

  useEffect(load, []);

  async function addReview(e) {
    e.preventDefault();
    if (!form.name || !form.product_name || !form.review_text) {
      alert('Please fill in all review fields.');
      return;
    }
    await api.post('/admin/reviews', form);
    setForm({ name: '', product_name: '', rating: 5, review_text: '' });
    load();
    showToast('Review added', 'fa-circle-check');
  }

  return (
    <section className="admin-panel active" data-panel="reviews">
      <div className="admin-panel-head"><h2>Reviews</h2></div>
      <div className="admin-card">
        <h3 style={{ fontSize: '0.98rem', marginBottom: 14 }}>Add a Review</h3>
        <form onSubmit={addReview} className="admin-inline-form">
          <input placeholder="Customer name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <CustomSelect
            value={form.rating} onChange={(v) => setForm({ ...form, rating: Number(v) })}
            options={[5, 4, 3, 2, 1].map((n) => [n, `${n} stars`])}
          />
          <input className="full" placeholder="Product name" value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} />
          <textarea className="full" placeholder="Review text" value={form.review_text} onChange={(e) => setForm({ ...form, review_text: e.target.value })} />
          <button type="submit" className="btn btn-primary btn-sm full">Add Review</button>
        </form>
      </div>
      {reviews.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((r) => (
        <div className="admin-item-row" key={r.id} style={{ alignItems: 'flex-start' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--rose-dark), var(--plum))', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
          }}>{(r.name || '?').slice(0, 1).toUpperCase()}</div>
          <div className="info">
            <strong>{r.name}</strong>
            <span>{r.product_name}</span>
            <div className="review-stars" style={{ color: 'var(--gold)', fontSize: '0.74rem', margin: '4px 0' }}>
              <Stars rating={r.rating} />
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-soft)', margin: 0 }}>{r.review_text}</p>
          </div>
        </div>
      ))}
      {!reviews.length && <p style={{ color: 'var(--ink-faint)' }}>No reviews yet.</p>}
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(reviews.length / PER_PAGE))} onChange={setPage} />
    </section>
  );
}
