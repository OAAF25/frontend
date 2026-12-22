import { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import {
  ArrowLeft, Clock, User, MapPin, CreditCard, ShoppingBag, RotateCcw, Pencil,
  Download, Truck, CheckCircle2, ListChecks, X,
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import BottomSheet from '../../components/BottomSheet';
import useSEO from '../../hooks/useSEO';

const STATUS_FLOW = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
// Kill switch — mirrors OrdersPanel.jsx. Flip both (plus the backend .env)
// together when it's time to turn real Delhivery shipping back on.
const DELHIVERY_ENABLED = false;

export default function OrderDetail() {
  useSEO({ title: 'Admin — Order Details', noindex: true });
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
  const [returnRequests, setReturnRequests] = useState([]);
  const [returnOpenId, setReturnOpenId] = useState(null);
  const [returnNotes, setReturnNotes] = useState('');
  const [returnSaving, setReturnSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!loading && user?.role !== 'admin') navigate('/login');
  }, [loading, user, navigate]);

  function load() {
    api.get(`/admin/orders/${code}`).then((r) => {
      setOrder(r.data.order);
      api.get('/admin/returns', { params: { order_id: r.data.order.id } }).then((r2) => setReturnRequests(r2.data.requests));
    });
  }
  useEffect(load, [code]);

  async function setReturnStatus(id, status) {
    setReturnSaving(true);
    try {
      const { data } = await api.put(`/admin/returns/${id}`, { status, admin_notes: returnNotes || undefined });
      if (data.refund_message) showToast(data.refund_message, 'fa-rotate-left');
      setReturnOpenId(null);
      setReturnNotes('');
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update this request.');
    } finally {
      setReturnSaving(false);
    }
  }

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
    const { data } = await api.put(`/admin/orders/${order.id}/cancel`);
    setConfirmAction(null);
    load();
    showToast(data.refund_message || 'Order cancelled', data.refunded ? 'fa-rotate-left' : 'fa-circle-check');
  }

  const [retrying, setRetrying] = useState(false);
  async function retryRefund() {
    setRetrying(true);
    try {
      const { data } = await api.put(`/admin/orders/${order.id}/retry-refund`);
      load();
      showToast(data.refund_message || 'Refund retried', data.refunded ? 'fa-rotate-left' : 'fa-circle-check');
    } catch (e) {
      alert(e.response?.data?.error || 'Could not retry the refund.');
    } finally {
      setRetrying(false);
    }
  }

  const [restoring, setRestoring] = useState(false);
  async function restoreOrder() {
    setRestoring(true);
    try {
      const { data } = await api.put(`/admin/orders/${order.id}/restore`);
      load();
      showToast(`Order restored to ${data.status}`, 'fa-rotate-left');
    } catch (e) {
      alert(e.response?.data?.error || 'Could not restore the order.');
    } finally {
      setRestoring(false);
    }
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

  const hasBottomBar = order && !(order.status === 'Delivered' || (order.status === 'Cancelled' && order.refund_id));

  return (
    <div className={`order-detail-page${hasBottomBar ? ' has-bottombar' : ''}`}>
      <div className="order-detail-topbar">
        <Link to={backTo} className="order-detail-back"><ArrowLeft className="ico-svg" /> Back to Previous Page</Link>
      </div>

      {!order && <div className="order-detail-card"><p>Loading order…</p></div>}

      {order && (
        <div className="order-detail-card">
          <div className="drawer-head-banner">
            <div className="drawer-row-top"><strong>{order.order_code}</strong><StatusBadge status={order.status} /></div>
            <div className="drawer-row-sub-actions">
              <p className="drawer-sub"><Clock className="ico-svg" /> {new Date(order.placed_at).toLocaleString('en-IN')}</p>
              {order.status !== 'Cancelled' ? (
                <button
                  type="button" className="drawer-invoice-btn" title="Download Invoice"
                  onClick={() => import('../../utils/invoicePdf').then((m) => m.downloadInvoicePdf(order)).catch((err) => { console.error(err); alert('Could not generate the invoice. Please try again.'); })}
                >
                  <Download className="ico-svg" />
                </button>
              ) : (
                <span className="drawer-invoice-btn drawer-invoice-btn-cancelled" title="Order Cancelled">
                  <X className="ico-svg" />
                </span>
              )}
            </div>
          </div>

          <div className="admin-drawer-body">
            <h4 className="sky"><User className="ico-svg" /> Customer</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Name:</span> {order.user_name}</div>
              {order.user_email && <div className="field-row"><span className="field-label">Email:</span> {order.user_email}</div>}
            </div>

            <h4 className="lav"><MapPin className="ico-svg" /> Delivery Address</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Name:</span> {order.address_name}</div>
              <div className="field-row"><span className="field-label">Address:</span> {order.address_line}</div>
              <div className="field-row"><span className="field-label">City:</span> {order.address_city} - {order.address_pin}</div>
              <div className="field-row"><span className="field-label">Phone:</span> {order.address_phone}</div>
            </div>

            <h4 className="mint"><CreditCard className="ico-svg" /> Payment</h4>
            <div className="field-list">
              <div className="field-row"><span className="field-label">Method:</span> {order.payment_method || '—'}</div>
              {order.razorpay_payment_id && (
                <div className="field-row"><span className="field-label">Payment ID:</span> {order.razorpay_payment_id}</div>
              )}
              {order.razorpay_order_id && (
                <div className="field-row"><span className="field-label">Razorpay Order:</span> {order.razorpay_order_id}</div>
              )}
              {order.refund_status && order.refund_status !== 'failed' && (
                <div className="field-row"><span className="field-label">Refund:</span> {order.refund_status} (ID: {order.refund_id})</div>
              )}
              {order.refund_status === 'failed' && (
                <>
                  <div className="field-row" style={{ color: 'var(--rose-dark)' }}>
                    <span className="field-label">Refund failed:</span> {order.refund_error || 'Unknown error'}
                  </div>
                  <button type="button" className="admin-mini-btn" style={{ marginTop: 4, alignSelf: 'flex-start' }} disabled={retrying} onClick={retryRefund}>
                    {retrying ? 'Retrying…' : 'Retry Refund'}
                  </button>
                </>
              )}
            </div>

            <h4 className="peach"><ShoppingBag className="ico-svg" /> Items</h4>
            <div className="drawer-items">
              {order.items.map((it) => (
                <div className="drawer-item-row" key={it.id}>
                  <span className="drawer-item-ico"><ShoppingBag className="ico-svg" /></span>
                  <span className="name">{it.product_name} ×{it.qty}</span>
                  <span className="amt">{fmt(it.line_total)}</span>
                </div>
              ))}
            </div>
            {(Number(order.discount_amount) > 0 || Number(order.delivery_fee) > 0 || Number(order.gst_amount) > 0) && (
              <>
                <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>Subtotal</span><span>{fmt(order.items_subtotal)}</span></div>
                {Number(order.discount_amount) > 0 && (
                  <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>First 100 discount</span><span>−{fmt(order.discount_amount)}</span></div>
                )}
                {Number(order.gst_amount) > 0 && (
                  <>
                    <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>Taxable Value</span><span>{fmt(order.taxable_value)}</span></div>
                    {Number(order.cgst_total) > 0 && (
                      <>
                        <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>CGST</span><span>{fmt(order.cgst_total)}</span></div>
                        <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>SGST</span><span>{fmt(order.sgst_total)}</span></div>
                      </>
                    )}
                    {Number(order.igst_total) > 0 && (
                      <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>IGST</span><span>{fmt(order.igst_total)}</span></div>
                    )}
                  </>
                )}
                <div className="drawer-row-total" style={{ fontWeight: 400, fontSize: '0.85rem' }}><span>Delivery</span><span>{Number(order.delivery_fee) > 0 ? fmt(order.delivery_fee) : 'FREE'}</span></div>
              </>
            )}
            <div className="drawer-row-total"><span>Total</span><strong>{fmt(order.total_amount)}</strong></div>
            {order.seller_gstin && (
              <p style={{ fontSize: '0.76rem', color: 'var(--ink-faint)', textAlign: 'right', margin: '4px 0 0' }}>Seller GSTIN: {order.seller_gstin}</p>
            )}

            {!!returnRequests.length && (
              <>
                <h4 className="lav"><RotateCcw className="ico-svg" /> Returns & Exchanges</h4>
                {returnRequests.map((r) => (
                  <div className="admin-item-row" key={r.id} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
                      <div className="info">
                        <strong>{r.type} — {r.product_name}</strong>
                        <span>{r.reason} — {r.description}</span>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.type === 'Exchange' && (r.requested_size || r.requested_note) && (
                      <p style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
                        Wants: {r.requested_size && <>size <strong>{r.requested_size}</strong></>}
                        {r.requested_size && r.requested_note && ' · '}
                        {r.requested_note}
                      </p>
                    )}
                    {!!r.photos?.length && (
                      <div className="multi-image-grid" style={{ marginTop: 10 }}>
                        {r.photos.map((url, i) => (
                          <a href={url} target="_blank" rel="noopener" key={i} className="multi-image-item">
                            <img src={url} alt="" />
                          </a>
                        ))}
                      </div>
                    )}
                    <div style={{ marginTop: 10 }}>
                      {returnOpenId === r.id ? (
                        <>
                          <textarea
                            rows={2} placeholder="Admin note (optional)" value={returnNotes} onChange={(e) => setReturnNotes(e.target.value)}
                            style={{ width: '100%', marginBottom: 8 }}
                          />
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {r.status === 'Requested' && (
                              <>
                                <button className="btn btn-primary btn-sm" disabled={returnSaving} onClick={() => setReturnStatus(r.id, 'Approved')}>Approve Claim</button>
                                <button className="btn btn-outline btn-sm" disabled={returnSaving} onClick={() => setReturnStatus(r.id, 'Rejected')}>Reject</button>
                              </>
                            )}
                            {r.status === 'Approved' && (
                              <button className="btn btn-primary btn-sm" disabled={returnSaving} onClick={() => setReturnStatus(r.id, 'Processing')}>Item Picked Up / In Transit</button>
                            )}
                            {r.status === 'Processing' && (
                              <button className="btn btn-primary btn-sm" disabled={returnSaving} onClick={() => setReturnStatus(r.id, 'Completed')}>
                                {r.type === 'Return' ? 'Confirm Received — Issue Refund' : 'Confirm Received — Complete Exchange'}
                              </button>
                            )}
                            <button className="admin-mini-btn" onClick={() => { setReturnOpenId(null); setReturnNotes(''); }}>Close</button>
                          </div>
                        </>
                      ) : (
                        <button className="admin-mini-btn" onClick={() => { setReturnOpenId(r.id); setReturnNotes(r.admin_notes || ''); }}>
                          <Pencil className="ico-svg" /> Manage
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}

            {DELHIVERY_ENABLED && (
              <>
                <h4 className="sky"><Truck className="ico-svg" /> Delivery Tracking</h4>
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
                              <CheckCircle2 className="ico-svg" /> {tracking.data.delivery_status || '—'}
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

            <h4 className="peach"><ListChecks className="ico-svg" /> Update Status</h4>
            <div className="status-update-box">
              {order.status === 'Cancelled' ? (
                order.refund_id ? (
                  <p style={{ color: 'var(--ink-faint)', margin: 0 }}>This order was already refunded and can't be restored. Place a new order instead.</p>
                ) : (
                  <p style={{ color: 'var(--ink-faint)', margin: 0 }}>Use the button below to restore this order.</p>
                )
              ) : order.status === 'Delivered' ? (
                <p style={{ color: 'var(--ink-faint)', margin: 0 }}>No further action for this order.</p>
              ) : (
                <p style={{ color: 'var(--ink-faint)', margin: 0 }}>Use the buttons below to update this order.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {order && hasBottomBar && (
        <div className="order-detail-bottombar">
          <div className="order-detail-bottombar-inner">
            {order.status === 'Cancelled' ? (
              <button type="button" className="btn btn-outline" disabled={restoring} onClick={restoreOrder}>
                {restoring ? 'Restoring…' : 'Un-cancel This Order'}
              </button>
            ) : order.status === 'Out for Delivery' ? (
              <>
                <input
                  type="text" placeholder="Enter OTP" maxLength={4}
                  value={otp} onChange={(e) => setOtp(e.target.value)}
                />
                <button className="btn btn-primary" onClick={confirmDelivery}>Confirm Delivered</button>
                <button className="btn btn-outline" onClick={askCancel}>Cancel Order</button>
              </>
            ) : (
              <>
                <button className="btn btn-primary" onClick={askAdvance}>
                  Mark as {STATUS_FLOW[STATUS_FLOW.indexOf(order.status) + 1]}
                </button>
                <button className="btn btn-outline" onClick={askCancel}>Cancel Order</button>
              </>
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
