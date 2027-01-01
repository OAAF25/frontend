import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Route, CalendarCheck, Key, MapPin, CreditCard, ShoppingBag, RotateCcw, Download, X, Truck, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import OrderStepper from '../components/OrderStepper';
import BottomSheet from '../components/BottomSheet';
import ReturnRequestForm from '../components/ReturnRequestForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/client';
import useSEO from '../hooks/useSEO';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
const CANCELLABLE_STATUSES = ['Placed'];

export default function OrderDetail() {
  useSEO({ title: 'Order Details', noindex: true });
  const { user } = useAuth();
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [returnRequests, setReturnRequests] = useState([]);
  const [returnItem, setReturnItem] = useState(null); // the order_item currently being requested on
  const [tracking, setTracking] = useState(null);
  const { showToast } = useToast();

  async function loadTracking() {
    setTracking({ loading: true });
    try {
      const { data } = await api.get(`/orders/${code}/delhivery-tracking`);
      setTracking({ data: data.tracking });
    } catch (err) {
      setTracking({ error: err.response?.data?.error || 'Could not load tracking.' });
    }
  }

  function load() {
    api.get(`/orders/${code}`)
      .then((r) => setOrder(r.data.order))
      .catch(() => setError(true));
    api.get(`/orders/${code}/returns`).then((r) => setReturnRequests(r.data.requests)).catch(() => {});
  }
  useEffect(() => {
    if (!user) return;
    load();
  }, [user, code]);

  // The latest request on this item, for showing its badge/history.
  function returnRequestFor(itemId) {
    return returnRequests.find((r) => r.order_item_id === itemId);
  }
  // Only a non-Rejected request actually blocks a new one — matches the
  // backend's own rule, so "Rejected" lets the customer try again.
  function blockingReturnRequestFor(itemId) {
    return returnRequests.find((r) => r.order_item_id === itemId && r.status !== 'Rejected');
  }

  function handleReturnDone() {
    setReturnItem(null);
    load();
    showToast('Request submitted — we\'ll review it shortly.', 'fa-circle-check');
  }

  async function cancelOrder() {
    setCancelling(true);
    try {
      const { data } = await api.put(`/orders/${code}/cancel`);
      setConfirmCancel(false);
      load();
      showToast(data.refund_message || 'Order cancelled', data.refunded ? 'fa-rotate-left' : 'fa-circle-check');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not cancel the order.');
    } finally {
      setCancelling(false);
    }
  }

  return (
    <Layout>
      <div className="order-detail-page" style={{ background: 'transparent', minHeight: 0, paddingTop: 36, paddingBottom: 180 }}>
        <div className="order-detail-topbar">
          <Link to="/orders" className="order-detail-back"><ArrowLeft className="ico-svg" /> Back to My Orders</Link>
        </div>

        {!user && (
          <div className="order-detail-card"><div className="admin-drawer-body"><p>Please log in to view this order.</p></div></div>
        )}

        {user && error && (
          <div className="order-detail-card"><div className="admin-drawer-body"><p>We couldn't find that order.</p></div></div>
        )}

        {user && !error && !order && (
          <div className="order-detail-card"><div className="admin-drawer-body"><p>Loading order…</p></div></div>
        )}

        {order && (
          <div className="order-detail-card">
            <div className="drawer-head-banner">
              <div className="drawer-row-top"><strong>{order.order_code}</strong><StatusBadge status={order.status} /></div>
              <p className="drawer-sub"><Clock className="ico-svg" /> Placed {new Date(order.placed_at).toLocaleString('en-IN')}</p>
            </div>

            <div className="admin-drawer-body">
              <h4 className="sky"><Route className="ico-svg" /> Order Status</h4>
              <OrderStepper status={order.status} />

              {order.status === 'Delivered' && order.delivered_at && (
                <p style={{ marginTop: 10, fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                  <CalendarCheck className="ico-svg" /> Delivered on {new Date(order.delivered_at).toLocaleString('en-IN')}
                  {order.return_window_open
                    ? <> — return/exchange window open until {new Date(new Date(order.delivered_at).getTime() + 7 * 86400000).toLocaleDateString('en-IN')}</>
                    : <> — return/exchange window has closed</>}
                </p>
              )}

              {order.status === 'Out for Delivery' && order.delivery_otp && (
                <div className="otp-box" style={{ marginTop: 16 }}>
                  <Key className="ico-svg" /> <span>Share this OTP with the delivery person:</span> <strong>{order.delivery_otp}</strong>
                </div>
              )}

              {order.delhivery_awb && (
                <>
                  <h4 className="sky"><Truck className="ico-svg" /> Delivery Tracking</h4>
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
                </>
              )}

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
                {order.refund_status && (
                  <div className="field-row"><span className="field-label">Refund:</span> {order.refund_status === 'failed' ? 'Failed — contact support' : 'Processed (5-7 business days)'}</div>
                )}
              </div>

              <h4 className="peach"><ShoppingBag className="ico-svg" /> Items</h4>
              <div className="drawer-items">
                {order.items.map((it) => {
                  const req = returnRequestFor(it.id);
                  const blocking = blockingReturnRequestFor(it.id);
                  return (
                    <div className="drawer-item-row" key={it.id} style={{ flexWrap: 'wrap' }}>
                      <span className="drawer-item-ico"><ShoppingBag className="ico-svg" /></span>
                      <span className="name">{it.product_name} ×{it.qty}</span>
                      <span className="amt">{fmt(it.line_total)}</span>
                      {order.status === 'Delivered' && req && (
                        <span style={{ width: '100%', marginTop: 6 }}>
                          <StatusBadge status={req.status} /> <span style={{ fontSize: '0.78rem', color: 'var(--ink-faint)' }}>{req.type} request</span>
                        </span>
                      )}
                      {order.status === 'Delivered' && !blocking && (
                        order.return_window_open ? (
                          <button type="button" className="admin-mini-btn" style={{ width: '100%', marginTop: 6 }} onClick={() => setReturnItem(it)}>
                            <RotateCcw className="ico-svg" /> {req ? 'Request Again' : 'Return / Exchange'}
                          </button>
                        ) : (
                          <span style={{ width: '100%', marginTop: 6, fontSize: '0.78rem', color: 'var(--ink-faint)' }}>
                            Return/exchange window (7 days from delivery) has closed.
                          </span>
                        )
                      )}
                    </div>
                  );
                })}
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

              {order.status !== 'Cancelled' ? (
                <button className="btn btn-primary btn-block admin-invoice-btn" type="button" onClick={() => import('../utils/invoicePdf').then((m) => m.downloadInvoicePdf(order)).catch((err) => { console.error(err); alert('Could not generate the invoice. Please try again.'); })}>
                  <Download className="ico-svg" /> Download Invoice
                </button>
              ) : (
                <div className="btn btn-block invoice-cancelled-note" aria-disabled="true">
                  <X className="ico-svg" /> Order Cancelled
                </div>
              )}

              {CANCELLABLE_STATUSES.includes(order.status) && (
                <button className="btn btn-outline btn-block" style={{ marginTop: 10 }} type="button" onClick={() => setConfirmCancel(true)}>
                  <X className="ico-svg" /> Cancel Order
                </button>
              )}

              {!CANCELLABLE_STATUSES.includes(order.status) && order.status !== 'Cancelled' && order.status !== 'Delivered' && (
                <div style={{ marginTop: 10, padding: '14px 16px', background: 'var(--cream-soft)', borderRadius: 'var(--radius-md)', fontSize: '0.84rem', color: 'var(--ink-soft)' }}>
                  <p style={{ marginBottom: 10 }}>This order is <strong>{order.status.toLowerCase()}</strong> and can no longer be cancelled here. To request a cancellation, message us on WhatsApp.</p>
                  <a
                    className="btn btn-wa btn-block"
                    href={`https://wa.me/918882878046?text=${encodeURIComponent(`Hi, I'd like to cancel my order ${order.order_code}.`)}`}
                    target="_blank" rel="noopener"
                  >
                    <i className="fa-brands fa-whatsapp"></i> Request Cancellation
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <BottomSheet open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel Order">
        <div className="bottom-sheet-confirm">
          <p>Cancel order <strong>{order?.order_code}</strong>? This can't be undone.</p>
          <div className="bottom-sheet-confirm-actions">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmCancel(false)}>Keep Order</button>
            <button type="button" className="btn btn-primary btn-sm" style={{ background: 'var(--rose-dark)' }} disabled={cancelling} onClick={cancelOrder}>
              {cancelling ? 'Cancelling…' : 'Cancel Order'}
            </button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet open={!!returnItem} onClose={() => setReturnItem(null)} title="Return / Exchange">
        {returnItem && (
          <ReturnRequestForm
            item={returnItem}
            orderCode={order.order_code}
            onDone={handleReturnDone}
            onCancel={() => setReturnItem(null)}
          />
        )}
      </BottomSheet>
    </Layout>
  );
}
