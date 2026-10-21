import { useEffect, useState } from 'react';
import api from '../../../api/client';
import CustomSelect from '../../../components/CustomSelect';

export default function ReviewsPanel() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ name: '', product_name: '', rating: 5, review_text: '' });

  function load() {
    api.get('/reviews').then((r) => setReviews(r.data.reviews));
  }

  useEffect(load, []);

  async function addReview(e) {
    e.preventDefault();
    await api.post('/admin/reviews', form);
    setForm({ name: '', product_name: '', rating: 5, review_text: '' });
    load();
  }

  return (
    <section className="admin-panel" data-panel="reviews">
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
      {reviews.map((r) => (
        <div className="admin-item-row" key={r.id} style={{ alignItems: 'flex-start' }}>
          <div className="info">
            <strong>{r.name}</strong>
            <span>{r.product_name} · {r.rating}★</span>
            <p style={{ fontSize: '0.82rem', margin: '4px 0 0' }}>{r.review_text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
