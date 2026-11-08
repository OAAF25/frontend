import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import OrderStepper from '../components/OrderStepper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { downloadInvoicePdf } from '../utils/invoicePdf';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

export default function OrderDetail() {
  const { user } = useAuth();
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get(`/orders/${code}`)
      .then((r) => setOrder(r.data.order))
      .catch(() => setError(true));
  }, [user, code]);

  return (
    <Layout>
      <div className="order-detail-page" style={{ background: 'transparent', minHeight: 0, paddingTop: 36, paddingBottom: 180 }}>
        <div className="order-detail-topbar">
          <Link to="/orders" className="order-detail-back"><i className="fa-solid fa-arrow-left"></i> Back to My Orders</Link>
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
              <p className="drawer-sub"><i className="fa-solid fa-clock"></i> Placed {new Date(order.placed_at).toLocaleString('en-IN')}</p>
            </div>

            <div className="admin-drawer-body">
              <h4 className="sky"><i className="fa-solid fa-route"></i> Order Status</h4>
              <OrderStepper status={order.status} />

              {order.status === 'Out for Delivery' && order.delivery_otp && (
                <div className="otp-box" style={{ marginTop: 16 }}>
                  <i className="fa-solid fa-key"></i> <span>Share this OTP with the delivery person:</span> <strong>{order.delivery_otp}</strong>
                </div>
              )}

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
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
