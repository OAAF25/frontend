import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Package, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import useSEO from '../hooks/useSEO';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');
const PER_PAGE = 8;

export default function Orders() {
  useSEO({ title: 'My Orders', noindex: true, path: '/orders' });
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    if (user) api.get('/orders').then((r) => setOrders(r.data.orders));
  }, [user]);

  useEffect(() => {
    api.get('/featured').then((r) => setFeatured(r.data.featured.slice(0, 4)));
  }, []);

  const filtered = search
    ? orders.filter((o) => o.order_code.toLowerCase().includes(search.toLowerCase()))
    : orders;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  useEffect(() => { setPage(1); }, [search]);

  return (
    <Layout>
      <PageHeader crumb="My Orders" eyebrow="Track your pouches" title="My Orders" />

      <section className="section-pad-sm">
        <div className="container" style={{ maxWidth: 680 }}>
          {user && !!orders.length && (
            <div className="admin-search-box" style={{ marginBottom: 20 }}>
              <Search className="ico-svg" />
              <input placeholder="Search by Order ID" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          )}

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
              <Package className="ico-svg" />
              <p>No orders yet.</p>
              <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Shop Pouches</Link>
            </div>
          )}

          {user && !!orders.length && !filtered.length && (
            <p style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>No orders match that ID.</p>
          )}

          {user && !!filtered.length && (
            <>
              <div className="sales-row-list">
                {paged.map((o) => (
                  <div className="sales-row" key={o.id} onClick={() => navigate(`/orders/${o.order_code}`)}>
                    <img className="sms-thumb" src={o.items[0]?.product_image || '/images/placeholder.jpeg'} alt="" />
                    <div className="sms-info">
                      <span className="sms-id">{o.order_code}</span>
                      <span className="sms-meta">
                        {new Date(o.placed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · {fmt(o.total_amount)}
                      </span>
                    </div>
                    <StatusBadge status={o.status} />
                    <ChevronRight className="ico-svg sms-chevron" />
                  </div>
                ))}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </section>

      {!!featured.length && (
        <section className="section-pad-sm bg-cream-soft">
          <div className="container">
            <div className="section-head center reveal">
              <span className="eyebrow-badge peach">You might also like</span>
              <h2 className="nowrap-heading">Keep Exploring</h2>
            </div>
            <div className="product-grid stagger" data-grid="featured">
              {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
