import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import OrderStepper from '../components/OrderStepper';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

export default function OrderDetail() {
  const { user } = useAuth();
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get(`/orders/${id}`)
      .then((r) => setOrder(r.data.order))
      .catch(() => setError(true));
  }, [user, id]);

  function downloadInvoice() {
    if (!order) return;
    const itemsRows = order.items.map((it) =>
      `<tr><td>${it.product_name}</td><td style="text-align:center;">${it.qty}</td><td style="text-align:right;">${fmt(it.unit_price)}</td><td style="text-align:right;">${fmt(it.line_total)}</td></tr>`
    ).join('');
    const addr = `${order.address_name}<br>${order.address_line}<br>${order.address_city} – ${order.address_pin}<br>${order.address_phone}`;
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Invoice ${order.order_code}</title>
      <style>
        body{font-family:Georgia,'Times New Roman',serif;color:#2B1C20;max-width:680px;margin:40px auto;padding:0 24px;}
        h1{font-size:1.5rem;color:#5B2A3A;margin-bottom:2px;}
        .muted{color:#8a7872;font-size:0.84rem;}
        .head-row{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #5B2A3A;padding-bottom:18px;margin-bottom:24px;}
        .badge{display:inline-block;padding:4px 12px;border-radius:999px;background:#F3E6DE;color:#5B2A3A;font-size:0.76rem;font-weight:bold;}
        .cols{display:flex;justify-content:space-between;gap:24px;margin-bottom:26px;}
        .cols h3{font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:#8a7872;margin-bottom:6px;}
        table{width:100%;border-collapse:collapse;margin-bottom:20px;}
        th{background:#5B2A3A;color:#E9C98A;text-align:left;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.04em;padding:10px 12px;}
        td{padding:10px 12px;border-bottom:1px solid #eee;font-size:0.88rem;}
        .total-row{text-align:right;font-size:1.2rem;font-weight:bold;color:#5B2A3A;padding:14px 12px 0;}
        footer{margin-top:30px;text-align:center;color:#8a7872;font-size:0.78rem;}
      </style></head><body>
      <div class="head-row"><div><h1>ONE ABOVE ALL</h1><span class="muted">Handmade Pouches</span></div>
      <div style="text-align:right;"><strong>Invoice</strong><br><span class="muted">${order.order_code}</span><br><span class="badge">${order.status}</span></div></div>
      <div class="cols">
        <div><h3>Billed To</h3>${order.address_name}<br>${addr}</div>
        <div><h3>Order Info</h3>Date: ${new Date(order.placed_at).toLocaleString('en-IN')}<br>Payment: ${order.payment_method || '—'}</div>
      </div>
      <table><thead><tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Price</th><th style="text-align:right;">Amount</th></tr></thead><tbody>${itemsRows}</tbody></table>
      <div class="total-row">Total: ${fmt(order.total_amount)}</div>
      <footer>Thank you for shopping with ONE ABOVE ALL.</footer>
      </body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice-${order.order_code}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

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
              <p>{order.address_name}, {order.address_line}, {order.address_city} – {order.address_pin}<br />{order.address_phone}</p>

              <h4 className="mint"><i className="fa-solid fa-credit-card"></i> Payment</h4>
              <p>{order.payment_method || '—'}</p>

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

              <button className="btn btn-primary btn-block admin-invoice-btn" type="button" onClick={downloadInvoice}>
                <i className="fa-solid fa-download"></i> Download Invoice
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
