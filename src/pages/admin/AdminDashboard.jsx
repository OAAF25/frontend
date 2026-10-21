import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import SalesPanel from './panels/SalesPanel';
import OrdersPanel from './panels/OrdersPanel';
import ProductsPanel from './panels/ProductsPanel';
import ContentPanel from './panels/ContentPanel';
import FeaturedPanel from './panels/FeaturedPanel';
import ReviewsPanel from './panels/ReviewsPanel';
import OrderDrawer from './OrderDrawer';

const TABS = [
  { key: 'sales', label: 'Sales', icon: 'fa-chart-line' },
  { key: 'orders', label: 'Orders', icon: 'fa-box' },
  { key: 'products', label: 'Products', icon: 'fa-bag-shopping' },
  { key: 'categories', label: 'Shop by Category', icon: 'fa-grip' },
  { key: 'featured', label: 'Loved by You', icon: 'fa-heart' },
  { key: 'gallery', label: 'See Them in Action', icon: 'fa-images' },
  { key: 'testimonials', label: 'Customer Love', icon: 'fa-quote-left' },
  { key: 'reviews', label: 'Reviews', icon: 'fa-star' },
];

export default function AdminDashboard() {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('sales');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openOrderId, setOpenOrderId] = useState(null);

  useEffect(() => {
    if (!admin) navigate('/admin/login');
  }, [admin, navigate]);

  if (!admin) return null;

  function selectTab(key) {
    setTab(key);
    setSidebarOpen(false);
  }

  function renderPanel() {
    switch (tab) {
      case 'sales': return <SalesPanel onOpenOrder={setOpenOrderId} />;
      case 'orders': return <OrdersPanel />;
      case 'products': return <ProductsPanel />;
      case 'featured': return <FeaturedPanel />;
      case 'reviews': return <ReviewsPanel />;
      default: return <ContentPanel section={tab} />; // categories / gallery / testimonials
    }
  }

  return (
    <>
      <div className="admin-topbar" style={{ display: 'flex' }}>
        <span className="admin-topbar-name">{admin.name}</span>
        <button className="admin-menu-toggle" type="button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}>
          <i className="fa-solid fa-bars"></i>
        </button>
      </div>
      <div className="admin-sidebar-backdrop" style={{ display: sidebarOpen ? 'block' : 'none' }} onClick={() => setSidebarOpen(false)}></div>

      <main>
        <div className="admin-shell">
          <aside className={`admin-sidebar${sidebarOpen ? ' mobile-open' : ''}`}>
            <div className="admin-sidebar-brand">
              <img src="/images/logo/logo2-removebg.png" alt="ONE ABOVE ALL logo" />
            </div>
            <span className="admin-sidebar-label">Dashboard</span>
            <nav>
              {TABS.map((t) => (
                <button
                  key={t.key}
                  className={`admin-nav-btn${tab === t.key ? ' active' : ''}`}
                  onClick={() => selectTab(t.key)}
                >
                  <i className={`fa-solid ${t.icon}`}></i> <span>{t.label}</span>
                </button>
              ))}
            </nav>
            <a className="admin-sidebar-action" href="/">
              <i className="fa-solid fa-arrow-up-right-from-square"></i> <span>View Site</span>
            </a>
            <button className="admin-sidebar-action is-logout" onClick={() => logout().then(() => navigate('/'))}>
              <i className="fa-solid fa-right-from-bracket"></i> <span>Log Out</span>
            </button>
          </aside>
          <div className="admin-content">{renderPanel()}</div>
        </div>
      </main>

      <OrderDrawer orderId={openOrderId} onClose={() => setOpenOrderId(null)} />
    </>
  );
}
