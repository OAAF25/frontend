import { useEffect, useState } from 'react';
import api from '../../../api/client';
import StatusBadge from '../../../components/StatusBadge';
import CustomSelect from '../../../components/CustomSelect';
import Pagination from '../../../components/Pagination';

const STATUS_FLOW = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const PER_PAGE = 8;

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [otpInputs, setOtpInputs] = useState({});
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({ status: '', from: '', to: '' });
  const [page, setPage] = useState(1);

  function load(params = filters) {
    api.get('/admin/orders', { params }).then((r) => setOrders(r.data.orders));
    setPage(1);
  }

  useEffect(load, []);

  async function advance(order) {
    const idx = STATUS_FLOW.indexOf(order.status);
    const next = STATUS_FLOW[idx + 1];
    await api.put(`/admin/orders/${order.id}/advance`, { status: next });
    load();
  }

  async function confirmDelivery(order) {
    try {
      await api.put(`/admin/orders/${order.id}/confirm-delivery`, { otp: otpInputs[order.id] || '' });
      load();
    } catch (e) {
      alert(e.response?.data?.error || 'Incorrect OTP.');
    }
  }

  async function cancel(order) {
    if (!confirm('Cancel this order?')) return;
    await api.put(`/admin/orders/${order.id}/cancel`);
    load();
  }

  const totalPages = Math.max(1, Math.ceil(orders.length / PER_PAGE));
  const paged = orders.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="admin-panel active" data-panel="orders">
      <div className="admin-panel-head">
        <h2>Orders</h2>
        <button className="admin-filter-btn" type="button" aria-label="Filter orders" onClick={() => setShowFilter(true)}>
          <i className="fa-solid fa-filter"></i>
        </button>
      </div>
      {paged.map((o) => (
        <div className="order-card" key={o.id}>
          <div className="top-row">
            <div>
              <div className="order-id">{o.order_code}</div>
              <div className="order-meta">{o.user_name} · {new Date(o.placed_at).toLocaleString('en-IN')} · ₹{o.total_amount}</div>
            </div>
            <StatusBadge status={o.status} />
          </div>
          <p>{o.items.map((it) => `${it.product_name} ×${it.qty}`).join(', ')}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {o.status === 'Cancelled' || o.status === 'Delivered' ? (
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-faint)' }}>No further action</span>
            ) : o.status === 'Out for Delivery' ? (
              <>
                <input
                  type="text" placeholder="Enter OTP" maxLength={4}
                  style={{ width: 100, padding: '9px 10px', border: '1px solid var(--line)', borderRadius: 8 }}
                  value={otpInputs[o.id] || ''}
                  onChange={(e) => setOtpInputs({ ...otpInputs, [o.id]: e.target.value })}
                />
                <button className="admin-mini-btn" onClick={() => confirmDelivery(o)}>Confirm Delivered</button>
                <button className="admin-mini-btn" onClick={() => cancel(o)}>Cancel</button>
              </>
            ) : (
              <>
                <button className="admin-mini-btn" onClick={() => advance(o)}>
                  Mark as {STATUS_FLOW[STATUS_FLOW.indexOf(o.status) + 1]}
                </button>
                <button className="admin-mini-btn" onClick={() => cancel(o)}>Cancel</button>
              </>
            )}
          </div>
        </div>
      ))}
      {!orders.length && <p>No orders match this filter.</p>}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <div className={`modal-overlay admin-filter-overlay${showFilter ? ' open' : ''}`}>
        <div className="modal-box admin-filter-modal">
          <button className="modal-close" type="button" aria-label="Close" onClick={() => setShowFilter(false)}><i className="fa-solid fa-xmark"></i></button>
          <h3>Filter Orders</h3>
          <div className="form-field">
            <label>Status</label>
            <CustomSelect
              value={filters.status} onChange={(v) => setFilters({ ...filters, status: v })}
              options={[['', 'All Statuses'], ...['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map((s) => [s, s])]}
            />
          </div>
          <div className="form-field"><label>From</label><input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></div>
          <div className="form-field"><label>To</label><input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></div>
          <div className="admin-filter-modal-actions">
            <button className="btn btn-outline btn-sm" type="button" onClick={() => { const cleared = { status: '', from: '', to: '' }; setFilters(cleared); load(cleared); setShowFilter(false); }}>Clear</button>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => { load(filters); setShowFilter(false); }}>Apply</button>
          </div>
        </div>
      </div>
    </section>
  );
}
