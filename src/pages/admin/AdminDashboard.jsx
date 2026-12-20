import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  TrendingUp, Package, RotateCcw, ShoppingBag, Grip, Heart, Images, Quote,
  Clapperboard, Star, ShieldCheck, Menu, ExternalLink, LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useSEO from '../../hooks/useSEO';
import SalesPanel from './panels/SalesPanel';
import OrdersPanel from './panels/OrdersPanel';
import ProductsPanel from './panels/ProductsPanel';
import ContentPanel from './panels/ContentPanel';
import FeaturedPanel from './panels/FeaturedPanel';
import ReviewsPanel from './panels/ReviewsPanel';
import SecurityPanel from './panels/SecurityPanel';
import ReturnsPanel from './panels/ReturnsPanel';

const TABS = [
  { key: 'sales', label: 'Sales', icon: TrendingUp },
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'returns', label: 'Returns & Exchanges', icon: RotateCcw },
  { key: 'products', label: 'Products', icon: ShoppingBag },
  { key: 'categories', label: 'Shop by Category', icon: Grip },
  { key: 'featured', label: 'Loved by You', icon: Heart },
  { key: 'gallery', label: 'See Them in Action', icon: Images },
  { key: 'testimonials', label: 'Customer Love', icon: Quote },
  { key: 'instagram_reels', label: 'Instagram Reels', icon: Clapperboard },
  { key: 'reviews', label: 'Reviews', icon: Star },
  { key: 'security', label: 'Security Log', icon: ShieldCheck },
];

export default function AdminDashboard() {
  useSEO({ title: 'Admin Dashboard', noindex: true });
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') || 'sales');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const statRowRef = useRef(null);

  useEffect(() => {
    if (!loading && user?.role !== 'admin') navigate('/login');
  }, [loading, user, navigate]);

  // Mouse drag-to-scroll for the horizontal stat-card row on mobile, same as admin.js's enableRowDragScroll().
  useEffect(() => {
    const row = statRowRef.current;
    if (!row) return;
    let isDown = false, startX = 0, startScroll = 0;
    const onDown = (e) => { isDown = true; startX = e.pageX; startScroll = row.scrollLeft; row.classList.add('dragging'); };
    const onUp = () => { isDown = false; row.classList.remove('dragging'); };
    const onMove = (e) => { if (isDown) row.scrollLeft = startScroll - (e.pageX - startX); };
    row.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('mousemove', onMove);
    return () => {
      row.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('mousemove', onMove);
    };
  }, [tab]);

  if (!user || user.role !== 'admin') return null;

  function selectTab(key) {
    setTab(key);
    setSearchParams({ tab: key }, { replace: true });
    setSidebarOpen(false);
  }

  function renderPanel() {
    switch (tab) {
      case 'sales': return <SalesPanel statRowRef={statRowRef} />;
      case 'orders': return <OrdersPanel />;
      case 'returns': return <ReturnsPanel />;
      case 'products': return <ProductsPanel />;
      case 'featured': return <FeaturedPanel />;
      case 'reviews': return <ReviewsPanel />;
      case 'security': return <SecurityPanel />;
      default: return <ContentPanel section={tab} />; // categories / gallery / testimonials
    }
  }

  return (
    <>
      <div className="admin-topbar">
        <span className="admin-topbar-name">{user.name}</span>
        <button className="admin-menu-toggle" type="button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}>
          <Menu className="ico-svg" />
        </button>
      </div>
      <div className={`admin-sidebar-backdrop${sidebarOpen ? ' open' : ''}`} onClick={() => setSidebarOpen(false)}></div>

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
                  <t.icon className="ico-svg" /> <span>{t.label}</span>
                </button>
              ))}
            </nav>
            <a className="admin-sidebar-action" href="/">
              <ExternalLink className="ico-svg" /> <span>View Site</span>
            </a>
            <button className="admin-sidebar-action is-logout" onClick={() => logout().then(() => navigate('/'))}>
              <LogOut className="ico-svg" /> <span>Log Out</span>
            </button>
          </aside>
          <div className="admin-content">{renderPanel()}</div>
        </div>
      </main>
    </>
  );
}
