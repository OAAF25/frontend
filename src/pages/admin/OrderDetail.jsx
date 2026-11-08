import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import BottomSheet from '../../components/BottomSheet';
import { downloadInvoicePdf } from '../../utils/invoicePdf';

const STATUS_FLOW = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
// Kill switch — mirrors OrdersPanel.jsx. Flip both (plus the backend .env)
// together when it's time to turn real Delhivery shipping back on.
const DELHIVERY_ENABLED = false;

export default function OrderDetail() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { code } = useParams();
  const location = useLocation();
  const backTo = `/admin?tab=${location.state?.fromTab || 'sales'}`;
  const [order, setOrder] = useState(null);
  const [otp, setOtp] = useState('');
  const [shipping, setShipping] = useState(false);
  const [tracking, setTracking] = useState(null); // { loading, data, error }
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'advance' | 'cancel', title, body, confirmLabel }

  useEffect(() => {
    if (!loading && user?.role !== 'admin') navigate('/login');
  }, [loading, user, navigate]);

  function load() {
    api.get(`/admin/orders/${code}`).then((r) => setOrder(r.data.order));
  }
  useEffect(load, [code]);

  async function advance() {
    const next = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];
    await api.put(`/admin/orders/${order.id}/advance`, { status: next });
    setConfirmAction(null);
    load();
  }

  async function confirmDelivery() {
    try {
      await api.put(`/admin/orders/${order.id}/confirm-delivery`, { otp });
      setOtp('');
      load();
    } catch (e) {
      alert(e.response?.data?.error || 'Incorrect OTP.');
    }
  }

  async function cancelOrder() {
    await api.put(`/admin/orders/${order.id}/cancel`);
    setConfirmAction(null);
    load();
  }

  function askAdvance() {
    const next = STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1];
    setConfirmAction({
      type: 'advance',
      title: 'Update Order Status',
      body: <>Mark order <strong>{order.order_code}</strong> as <strong>{next}</strong>?</>,
      confirmLabel: `Mark as ${next}`,
    });
  }

  function askCancel() {
    setConfirmAction({
      type: 'cancel',
      title: 'Cancel Order',
      body: <>Cancel order <strong>{order.order_code}</strong>? This can't be undone.</>,
      confirmLabel: 'Cancel Order',
    });
  }

  async function shipDelhivery() {
    setShipping(true);
    try {
      await api.put(`/admin/orders/${order.id}/ship-delhivery`);
      load();
    } catch (e) {
      alert(e.response?.data?.error || 'Could not create the Delhivery shipment.');
    } finally {
      setShipping(false);
    }
  }

  async function loadTracking() {
    setTracking({ loading: true });
    try {
      const r = await api.get(`/admin/orders/${order.id}/delhivery-tracking`);
      setTracking({ loading: false, data: r.data.tracking });
    } catch (e) {
      setTracking({ loading: false, error: e.response?.data?.error || 'Could not fetch tracking.' });
    }
  }

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="order-detail-page">
      <div className="order-detail-topbar">
        <Link to={backTo} className="order-detail-back"><i className="fa-solid fa-arrow-left"></i> Back to Previous Page</Link>
      </div>

      {!order && <div className="order-detail-card"><p>Loading order…</p></div>}

      {order && (
        <div className="order-detail-card">
          <div className="drawer-head-banner">
            <div className="drawer-row-top"><strong>{order.order_code}</strong><StatusBadge status={order.status} /></div>
            <p className="drawer-sub"><i className="fa-solid fa-clock"></i> {new Date(order.placed_at).toLocaleString('en-IN')}</p>
          </div>

          <div className="admin-drawer-body">
            <h4 className="sky"><i className="fa-solid fa-user"></i> Customer</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Name:</span> {order.user_name}</div>
              {order.user_email && <div className="field-row"><span className="field-label">Email:</span> {order.user_email}</div>}
            </div>

            <h4 className="lav"><i className="fa-solid fa-location-dot"></i> Delivery Address</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Name:</span> {order.address_name}</div>
              <div className="field-row"><span className="field-label">Address:</span> {order.address_line}</div>
              <div className="field-row"><span className="field-label">City:</span> {order.address_city} - {order.address_pin}</div>
              <div className="field-row"><span className="field-label">Phone:</span> {order.address_phone}</div>
            </div>

            <h4 className="mint"><i className="fa-solid fa-credit-card"></i> Payment</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Method:</span> {order.payment_method || '—'}</div>
            </div>

            <h4 className="peach"><i className="fa-solid fa-bag-shopping"></i> Items</h4>
            <div className="drawer-items">
              {order.items.map((it) => (
                <div className="drawer-item-row" key={it.id}>
                  <span className="drawer-item-ico"><i className="fa-solid fa-bag-shopping"></i></span>
                  <span className="name">{it.product_name} ×{it.qty}</span>
                  <span className="amt">{fmt(it.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="drawer-row-total"><span>Total</span><strong>{fmt(order.total_amount)}</strong></div>

            <button className="btn btn-primary btn-block admin-invoice-btn" type="button" onClick={() => downloadInvoicePdf(order)}>
              <i className="fa-solid fa-download"></i> Download Invoice
            </button>

            {DELHIVERY_ENABLED && (
              <>
                <h4 className="sky"><i className="fa-solid fa-truck-fast"></i> Delivery Tracking</h4>
                {order.delhivery_awb ? (
                  <div className="delivery-track-box">
                    <div className="delivery-awb-row">
                      AWB: <strong>{order.delhivery_awb}</strong>
                      {order.delhivery_status && <> · {order.delhivery_status}</>}
                    </div>
                    <button className="admin-mini-btn" onClick={loadTracking}>
                      {tracking ? 'Refresh Tracking' : 'Load Live Tracking'}
                    </button>
                    {tracking && (
                      <div className="delivery-timeline">
                        {tracking.loading && <span>Loading…</span>}
                        {tracking.error && <span style={{ color: 'var(--rose-dark)' }}>{tracking.error}</span>}
                        {tracking.data && (
                          <>
                            <div className="delivery-timeline-status">
                              <i className="fa-solid fa-circle-check"></i> {tracking.data.delivery_status || '—'}
                            </div>
                            {(tracking.data.transit_history || []).slice().reverse().map((h, i) => (
                              <div className="delivery-event" key={i}>
                                <span className="node"></span>
                                <div>
                                  <div className="ev-status">{h.status}</div>
                                  <div className="ev-time">{h.transit_at_string}</div>
                                </div>
                              </div>
                            ))}
                            {!(tracking.data.transit_history || []).length && <span>No tracking events yet.</span>}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : order.status !== 'Cancelled' && (
                  <button className="btn btn-outline" disabled={shipping} onClick={shipDelhivery}>
                    {shipping ? 'Creating shipment…' : 'Ship with Delhivery'}
                  </button>
                )}
              </>
            )}

            <h4 className="peach"><i className="fa-solid fa-list-check"></i> Update Status</h4>
            {order.status === 'Cancelled' || order.status === 'Delivered' ? (
              <p style={{ color: 'var(--ink-faint)' }}>No further action for this order.</p>
            ) : order.status === 'Out for Delivery' ? (
              <div className="order-detail-actions">
                <input
                  type="text" placeholder="Enter OTP" maxLength={4}
                  value={otp} onChange={(e) => setOtp(e.target.value)}
                />
                <button className="btn btn-primary" onClick={confirmDelivery}>Confirm Delivered</button>
                <button className="btn btn-outline" onClick={askCancel}>Cancel Order</button>
              </div>
            ) : (
              <div className="order-detail-actions">
                <button className="btn btn-primary" onClick={askAdvance}>
                  Mark as {STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1]}
                </button>
                <button className="btn btn-outline" onClick={askCancel}>Cancel Order</button>
              </div>
            )}
          </div>
        </div>
      )}

      <BottomSheet open={!!confirmAction} onClose={() => setConfirmAction(null)} title={confirmAction?.title}>
        {confirmAction && (
          <div className="bottom-sheet-confirm">
            <p>{confirmAction.body}</p>
            <div className="bottom-sheet-confirm-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmAction(null)}>Cancel</button>
              <button
                type="button" className="btn btn-primary btn-sm"
                style={confirmAction.type === 'cancel' ? { background: 'var(--rose-dark)' } : undefined}
                onClick={confirmAction.type === 'cancel' ? cancelOrder : advance}
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
