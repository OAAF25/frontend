import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const STATUS_FLOW = ['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

function OrderStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#8a3030', fontWeight: 600, fontSize: '0.88rem' }}>
        <i className="fa-solid fa-circle-xmark"></i> This order was cancelled.
      </div>
    );
  }
  const currentIndex = STATUS_FLOW.indexOf(status);
  return (
    <div className="order-stepper">
      {STATUS_FLOW.map((step, i) => (
        <Fragment key={step}>
          <div className={`step ${i < currentIndex ? 'done' : i === currentIndex ? 'current' : ''}`}>
            <span className="dot">{i < currentIndex ? <i className="fa-solid fa-check"></i> : i + 1}</span>
            <span className="label">{step}</span>
          </div>
          {i < STATUS_FLOW.length - 1 && <div className={`bar ${i < currentIndex ? 'done' : ''}`}></div>}
        </Fragment>
      ))}
    </div>
  );
}

export default function Orders() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (user) api.get('/orders').then((r) => setOrders(r.data.orders));
  }, [user]);

  return (
    <Layout>
      <PageHeader crumb="My Orders" eyebrow="Track your pouches" title="My Orders" />

      <section className="section-pad-sm">
        <div className="container" style={{ maxWidth: 820 }}>
          {!loading && !user && (
            <div className="form-card reveal" style={{ padding: 40, textAlign: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 10 }}>Log in to see your orders</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)', marginBottom: 18 }}>Your order history is tied to your account.</p>
              <Link to="/login" className="btn btn-primary" style={{ marginRight: 10 }}>Log In</Link>
              <Link to="/signup" className="btn btn-outline">Sign Up</Link>
            </div>
          )}

          {user && !orders.length && (
            <div className="cart-empty">
              <i className="fa-solid fa-box"></i>
              <p>No orders yet.</p>
              <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Shop Pouches</Link>
            </div>
          )}

          {orders.map((o) => (
            <div className="order-card" key={o.id}>
              <div className="top-row">
                <div>
                  <div className="order-id">{o.order_code}</div>
                  <div className="order-meta">
                    Placed {new Date(o.placed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {fmt(o.total_amount)}
                  </div>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <OrderStepper status={o.status} />
              <div style={{ marginTop: 18 }}>
                {o.items.map((it) => (
                  <div className="item-row" key={it.id}>
                    <img src={it.product_image} alt="" />
                    <span>{it.product_name} × {it.qty}</span>
                  </div>
                ))}
              </div>
              {o.status === 'Out for Delivery' && o.delivery_otp && (
                <div className="otp-box">
                  <i className="fa-solid fa-key"></i> <span>Share this OTP with the delivery person:</span> <strong>{o.delivery_otp}</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
