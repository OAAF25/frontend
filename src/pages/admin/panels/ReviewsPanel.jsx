import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../../api/client';
import CustomSelect from '../../../components/CustomSelect';
import BottomSheet from '../../../components/BottomSheet';
import Pagination from '../../../components/Pagination';
import { useToast } from '../../../context/ToastContext';

const PER_PAGE = 8;
const EMPTY = { name: '', product_name: '', rating: 5, review_text: '' };

function Stars({ rating }) {
  const stars = [];
  for (let i = 0; i < 5; i++) stars.push(<i key={i} className={`fa-${i < rating ? 'solid' : 'regular'} fa-star`}></i>);
  return <>{stars}</>;
}

export default function ReviewsPanel() {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = hidden, object = open (new or editing)
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [page, setPage] = useState(1);
  const { showToast } = useToast();

  function load() {
    api.get('/admin/reviews').then((r) => setReviews(r.data.reviews));
  }

  useEffect(load, []);

  async function saveForm(e) {
    e.preventDefault();
    if (!form.name || !form.product_name || !form.review_text) {
      alert('Please fill in all review fields.');
      return;
    }
    const wasEdit = !!form.id;
    if (wasEdit) {
      const { id, is_enabled, is_verified, user_id, product_id, created_at, ...rest } = form;
      await api.put(`/admin/reviews/${id}`, rest);
    } else {
      await api.post('/admin/reviews', form);
    }
    setForm(null);
    load();
    showToast(wasEdit ? 'Review updated' : 'Review added', 'fa-circle-check');
  }

  async function toggleEnabled(r) {
    await api.put(`/admin/reviews/${r.id}`, { is_enabled: r.is_enabled ? 0 : 1 });
    load();
  }

  async function remove(r) {
    await api.delete(`/admin/reviews/${r.id}`);
    setConfirmDelete(null);
    load();
    showToast('Review deleted', 'fa-trash');
  }

  const filtered = search
    ? reviews.filter((r) => `${r.name} ${r.product_name}`.toLowerCase().includes(search.toLowerCase()))
    : reviews;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  useEffect(() => { setPage(1); }, [search]);

  return (
    <section className="admin-panel active" data-panel="reviews">
      <div className="admin-panel-head">
        <h2>Reviews</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setForm({ ...EMPTY })}>+ Add Review</button>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>Decide which reviews appear on the public Reviews page — hide, edit or delete any of them.</p>

      <div className="admin-search-box">
        <Search className="ico-svg" />
        <input placeholder="Search reviews" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {paged.map((r) => (
        <div className="admin-item-row" key={r.id} style={{ alignItems: 'flex-start' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--rose-dark), var(--plum))', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0,
          }}>{(r.name || '?').slice(0, 1).toUpperCase()}</div>
          <div className="info">
            <strong>{r.name}{!r.is_enabled ? ' (hidden)' : ''}</strong>
            <span>{r.product_name}</span>
            <div className="review-stars" style={{ color: 'var(--gold)', fontSize: '0.74rem', margin: '4px 0' }}>
              <Stars rating={r.rating} />
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-soft)', margin: 0 }}>{r.review_text}</p>
          </div>
          <div className="ctrls">
            <label style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={!!r.is_enabled} onChange={() => toggleEnabled(r)} /> Show
            </label>
            <button className="admin-mini-btn" onClick={() => setForm(r)}>Edit</button>
            <button className="admin-mini-btn" onClick={() => setConfirmDelete(r)}>Delete</button>
          </div>
        </div>
      ))}
      {!filtered.length && (
        <p style={{ color: 'var(--ink-faint)' }}>{search ? 'No reviews match your search.' : 'No reviews yet.'}</p>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <BottomSheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit Review' : 'Add New Review'}>
        {form && (
          <form onSubmit={saveForm}>
            <div className="bottom-sheet-scroll admin-inline-form">
              <input placeholder="Customer name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <CustomSelect
                value={form.rating} onChange={(v) => setForm({ ...form, rating: Number(v) })}
                options={[5, 4, 3, 2, 1].map((n) => [n, `${n} stars`])}
              />
              <input className="full" placeholder="Product name" value={form.product_name} onChange={(e) => setForm({ ...form, product_name: e.target.value })} />
              <textarea className="full" placeholder="Review text" value={form.review_text} onChange={(e) => setForm({ ...form, review_text: e.target.value })} />
            </div>
            <div className="bottom-sheet-footer">
              <button type="submit" className="btn btn-primary btn-sm">{form.id ? 'Save Changes' : 'Add Review'}</button>
            </div>
          </form>
        )}
      </BottomSheet>

      <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Review">
        {confirmDelete && (
          <div className="bottom-sheet-confirm">
            <p>Delete the review from <strong>{confirmDelete.name}</strong>? This can't be undone.</p>
            <div className="bottom-sheet-confirm-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" style={{ background: 'var(--rose-dark)' }} onClick={() => remove(confirmDelete)}>Delete</button>
            </div>
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
