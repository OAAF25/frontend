import { useEffect, useState } from 'react';
import { ChevronRight, User, MapPin, ShoppingBag, CreditCard, Truck, Images, StickyNote } from 'lucide-react';
import api from '../../../api/client';
import StatusBadge from '../../../components/StatusBadge';
import Pagination from '../../../components/Pagination';
import CustomSelect from '../../../components/CustomSelect';
import BottomSheet from '../../../components/BottomSheet';

const STATUSES = ['', 'Requested', 'Approved', 'Rejected', 'Processing', 'Completed'];

const PER_PAGE = 10;
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

/** Admin view of post-delivery return/exchange requests — approve/reject, add notes, trigger refunds. */
export default function ReturnsPanel() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(null); // the request open in the drawer
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/admin/returns', { params: filter ? { status: filter } : {} }).then((r) => {
      setRequests(r.data.requests);
      setActive((prev) => prev && r.data.requests.find((x) => x.id === prev.id));
    });
  }
  useEffect(() => { load(); setPage(1); }, [filter]);

  const totalPages = Math.max(1, Math.ceil(requests.length / PER_PAGE));
  const paged = requests.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function openRow(r) {
    setActive(r);
    setNotes(r.admin_notes || '');
  }

  async function setStatus(id, status) {
    setSaving(true);
    try {
      const { data } = await api.put(`/admin/returns/${id}`, { status, admin_notes: notes || undefined });
      if (data.refund_message) alert(data.refund_message);
      if (data.pickup_message) alert(data.pickup_message);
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

      <div className="sales-row-list">
        {paged.map((r) => (
          <div className="sales-row" key={r.id} onClick={() => openRow(r)}>
            <img className="sms-thumb" src={r.product_image || '/images/placeholder.jpeg'} alt="" />
            <div className="sms-info">
              <span className="sms-id">{r.product_name} ×{r.qty}</span>
              <span className="sms-meta">{r.type} · {r.order_code} · {r.customer_name}</span>
            </div>
            <StatusBadge status={r.status} />
            <ChevronRight className="ico-svg sms-chevron" />
          </div>
        ))}
        {!requests.length && (
          <p style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>
            No return/exchange requests{filter ? ` with status "${filter}"` : ''}.
          </p>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <BottomSheet open={!!active} onClose={() => setActive(null)} title={active ? `${active.type} Request` : ''}>
        {active && (
          <>
            <div className="bottom-sheet-scroll admin-drawer-body">
              <div className="drawer-row-top"><strong>{active.order_code}</strong><StatusBadge status={active.status} /></div>

              <h4 className="sky"><User className="ico-svg" /> Customer</h4>
              <div className="field-list">
                <div className="field-row"><span className="field-label">Name:</span> {active.customer_name}</div>
                <div className="field-row"><span className="field-label">Email:</span> {active.customer_email}</div>
              </div>

              <h4 className="lav"><MapPin className="ico-svg" /> Pickup Address</h4>
              <div className="field-list">
                <div className="field-row"><span className="field-label">Name:</span> {active.address_name}</div>
                <div className="field-row"><span className="field-label">Address:</span> {active.address_line}</div>
                <div className="field-row"><span className="field-label">City:</span> {active.address_city} - {active.address_pin}</div>
                <div className="field-row"><span className="field-label">Phone:</span> {active.address_phone}</div>
              </div>

              <h4 className="peach"><ShoppingBag className="ico-svg" /> Item</h4>
              <div className="field-list">
                <div className="field-row"><span className="field-label">Product:</span> {active.product_name} ×{active.qty}</div>
                <div className="field-row"><span className="field-label">Reason:</span> {active.reason}</div>
                <div className="field-row"><span className="field-label">Description:</span> {active.description}</div>
                {active.delivered_at && (
                  <div className="field-row"><span className="field-label">Delivered:</span> {new Date(active.delivered_at).toLocaleString('en-IN')}</div>
                )}
                <div className="field-row"><span className="field-label">Requested:</span> {new Date(active.created_at).toLocaleString('en-IN')}</div>
                {active.type === 'Exchange' && (active.requested_size || active.requested_note) && (
                  <div className="field-row">
                    <span className="field-label">Wants:</span>
                    {active.requested_size && <>size <strong>{active.requested_size}</strong></>}
                    {active.requested_size && active.requested_note && ' · '}
                    {active.requested_note}
                  </div>
                )}
              </div>

              {active.payment_method === 'Razorpay' && active.type === 'Return' && (
                <>
                  <h4 className="mint"><CreditCard className="ico-svg" /> Refund</h4>
                  <div className="field-list">
                    <div className="field-row"><span className="field-label">Amount:</span> {fmt(active.unit_price * active.qty)}</div>
                    <div className="field-row"><span className="field-label">Status:</span> {active.refund_status}</div>
                  </div>
                </>
              )}

              {active.reverse_awb && (
                <>
                  <h4 className="lav"><Truck className="ico-svg" /> Reverse Pickup</h4>
                  <div className="field-list">
                    <div className="field-row"><span className="field-label">AWB:</span> {active.reverse_awb}</div>
                  </div>
                </>
              )}

              {!!active.photos?.length && (
                <>
                  <h4 className="sky"><Images className="ico-svg" /> Photos</h4>
                  <div className="multi-image-grid">
                    {active.photos.map((url, i) => (
                      <a href={url} target="_blank" rel="noopener" key={i} className="multi-image-item">
                        <img src={url} alt="" />
                      </a>
                    ))}
                  </div>
                </>
              )}

              <h4 className="sky"><StickyNote className="ico-svg" /> Admin Note</h4>
              <textarea
                rows={2} placeholder="Add a note (optional)" value={notes} onChange={(e) => setNotes(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <div className="bottom-sheet-footer" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {active.status === 'Requested' && (
                <>
                  <button className="btn btn-primary" style={{ width: 'auto', flex: 1 }} disabled={saving} onClick={() => setStatus(active.id, 'Approved')}>Approve Claim</button>
                  <button className="btn btn-outline" style={{ width: 'auto', flex: 1 }} disabled={saving} onClick={() => setStatus(active.id, 'Rejected')}>Reject</button>
                </>
              )}
              {active.status === 'Approved' && (
                <button className="btn btn-primary" style={{ width: 'auto', flex: 1 }} disabled={saving} onClick={() => setStatus(active.id, 'Processing')}>Item Picked Up / In Transit</button>
              )}
              {active.status === 'Processing' && (
                <button className="btn btn-primary" style={{ width: 'auto', flex: 1 }} disabled={saving} onClick={() => setStatus(active.id, 'Completed')}>
                  {active.type === 'Return' ? 'Confirm Received — Issue Refund' : 'Confirm Received — Complete Exchange'}
                </button>
              )}
              {['Rejected', 'Completed'].includes(active.status) && (
                <p style={{ fontSize: '0.84rem', color: 'var(--ink-faint)', width: '100%', textAlign: 'center' }}>This request is closed.</p>
              )}
            </div>
          </>
        )}
      </BottomSheet>
    </section>
  );
}
