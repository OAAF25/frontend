import { useEffect, useState } from 'react';
import api from '../../../api/client';
import StatusBadge from '../../../components/StatusBadge';
import Pagination from '../../../components/Pagination';
import CustomSelect from '../../../components/CustomSelect';

const STATUSES = ['', 'Requested', 'Approved', 'Rejected', 'Processing', 'Completed'];

const PER_PAGE = 10;
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

/** Admin view of post-delivery return/exchange requests — approve/reject, add notes, trigger refunds. */
export default function ReturnsPanel() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/admin/returns', { params: filter ? { status: filter } : {} }).then((r) => setRequests(r.data.requests));
  }
  useEffect(() => { load(); setPage(1); }, [filter]);

  const totalPages = Math.max(1, Math.ceil(requests.length / PER_PAGE));
  const paged = requests.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  async function setStatus(id, status) {
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/returns/${id}`, { status, admin_notes: notes || undefined });
      if (data.refund_message) alert(data.refund_message);
      setOpenId(null);
      setNotes('');
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update this request.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-panel active" data-panel="returns">
      <div className="admin-panel-head">
        <h2>Returns & Exchanges</h2>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>
        Approve a claim first (arranges pickup — no money moves yet), mark it in transit once it's shipped back,
        then only confirm it received once the item is physically back in hand. A Return's refund fires automatically
        at that final step, not before.
      </p>

      <div className="form-field" style={{ maxWidth: 220, marginBottom: 16 }}>
        <label>Filter by status</label>
        <CustomSelect
          value={filter}
          onChange={setFilter}
          options={STATUSES.map((s) => [s, s || 'All statuses'])}
          ariaLabel="Filter by status"
        />
      </div>

      {paged.map((r) => (
        <div className="admin-item-row" key={r.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
            <img src={r.product_image} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
            <div className="info">
              <strong>{r.product_name} ×{r.qty}</strong>
              <span>{r.order_code} · {r.customer_name} ({r.customer_email})</span>
            </div>
            <StatusBadge status={r.status} />
          </div>

          <div style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--ink-soft)' }}>
            <strong>{r.type}</strong> · {r.reason} — {r.description}
            {r.type === 'Exchange' && (r.requested_size || r.requested_note) && (
              <p style={{ marginTop: 4 }}>
                Wants: {r.requested_size && <>size <strong>{r.requested_size}</strong></>}
                {r.requested_size && r.requested_note && ' · '}
                {r.requested_note && <>{r.requested_note}</>}
              </p>
            )}
            {r.payment_method === 'Razorpay' && r.type === 'Return' && (
              <p style={{ marginTop: 4 }}>Refund amount: {fmt(r.unit_price * r.qty)} · status: {r.refund_status}</p>
            )}
            {r.admin_notes && <p style={{ marginTop: 4, fontStyle: 'italic' }}>Note: {r.admin_notes}</p>}
          </div>

          {!!r.photos?.length && (
            <div className="multi-image-grid" style={{ marginTop: 10 }}>
              {r.photos.map((url, i) => (
                <a href={url} target="_blank" rel="noopener" key={i} className="multi-image-item">
                  <img src={url} alt="" />
                </a>
              ))}
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            {openId === r.id ? (
              <>
                <textarea
                  rows={2} placeholder="Admin note (optional)" value={notes} onChange={(e) => setNotes(e.target.value)}
                  style={{ width: '100%', marginBottom: 8 }}
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {r.status === 'Requested' && (
                    <>
                      <button className="btn btn-primary btn-sm" disabled={saving} onClick={() => setStatus(r.id, 'Approved')}>Approve Claim</button>
                      <button className="btn btn-outline btn-sm" disabled={saving} onClick={() => setStatus(r.id, 'Rejected')}>Reject</button>
                    </>
                  )}
                  {r.status === 'Approved' && (
                    <button className="btn btn-primary btn-sm" disabled={saving} onClick={() => setStatus(r.id, 'Processing')}>Item Picked Up / In Transit</button>
                  )}
                  {r.status === 'Processing' && (
                    <button className="btn btn-primary btn-sm" disabled={saving} onClick={() => setStatus(r.id, 'Completed')}>
                      {r.type === 'Return' ? 'Confirm Received — Issue Refund' : 'Confirm Received — Complete Exchange'}
                    </button>
                  )}
                  <button className="admin-mini-btn" onClick={() => { setOpenId(null); setNotes(''); }}>Close</button>
                </div>
              </>
            ) : (
              <button className="admin-mini-btn" onClick={() => { setOpenId(r.id); setNotes(r.admin_notes || ''); }}>
                <i className="fa-solid fa-pen"></i> Manage
              </button>
            )}
          </div>
        </div>
      ))}
      {!requests.length && <p style={{ color: 'var(--ink-faint)' }}>No return/exchange requests{filter ? ` with status "${filter}"` : ''}.</p>}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
