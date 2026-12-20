import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Package, IndianRupee, BarChart3, Search, ChevronRight } from 'lucide-react';
import api from '../../../api/client';
import StatusBadge from '../../../components/StatusBadge';
import Pagination from '../../../components/Pagination';
import BottomSheet from '../../../components/BottomSheet';

const PER_PAGE = 8;

export default function SalesPanel({ statRowRef }) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ orders: 0, revenue: 0, average: 0 });
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [range, setRange] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);

  function load(params = range) {
    api.get('/admin/sales', { params }).then((r) => setStats(r.data));
    api.get('/admin/orders', { params: { ...params, search } }).then((r) => setOrders(r.data.orders));
    setPage(1);
  }

  useEffect(() => { load(range); }, [search]);

  return (
    <section className="admin-panel active" data-panel="sales">
      <div className="admin-panel-head">
        <h2>Sales</h2>
        <button className="admin-filter-btn" type="button" aria-label="Filter by date" onClick={() => setShowFilter(true)}>
          <Filter className="ico-svg" />
        </button>
      </div>
      <div className="admin-stat-row" ref={statRowRef}>
        <div className="admin-stat">
          <div className="ico"><Package className="ico-svg" /></div>
          <div><strong>{stats.orders}</strong><span>Orders in range</span></div>
        </div>
        <div className="admin-stat">
          <div className="ico"><IndianRupee className="ico-svg" /></div>
          <div><strong>₹{stats.revenue}</strong><span>Revenue in range</span></div>
        </div>
        <div className="admin-stat">
          <div className="ico"><BarChart3 className="ico-svg" /></div>
          <div><strong>₹{stats.average}</strong><span>Average order value</span></div>
        </div>
      </div>
      <div className="admin-search-box">
        <Search className="ico-svg" />
        <input placeholder="Search by Order ID" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="sales-row-list">
        {orders.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((o) => (
          <div className="sales-row" key={o.id} onClick={() => navigate(`/admin/orders/${o.order_code}`, { state: { fromTab: 'sales' } })}>
            <img className="sms-thumb" src={o.items[0]?.product_image || '/images/placeholder.jpeg'} alt="" />
            <div className="sms-info">
              <span className="sms-id">{o.order_code}</span>
              <span className="sms-meta">{new Date(o.placed_at).toLocaleDateString('en-IN')} · ₹{o.total_amount}</span>
            </div>
            <StatusBadge status={o.status} />
            <ChevronRight className="ico-svg sms-chevron" />
          </div>
        ))}
        {!orders.length && (
          <p style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>
            {search ? 'No orders match that ID.' : 'No orders in this range.'}
          </p>
        )}
      </div>
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(orders.length / PER_PAGE))} onChange={setPage} />

      <BottomSheet open={showFilter} onClose={() => setShowFilter(false)} title="Filter by Date">
        <div className="bottom-sheet-scroll admin-inline-form" style={{ gridTemplateColumns: '1fr' }}>
          <div className="form-field"><label>From</label><input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></div>
          <div className="form-field"><label>To</label><input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></div>
        </div>
        <div className="bottom-sheet-footer" style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline btn-sm" type="button" style={{ width: 'auto', flex: '0 0 auto' }} onClick={() => { setRange({ from: '', to: '' }); load({ from: '', to: '' }); setShowFilter(false); }}>All Time</button>
          <button className="btn btn-primary btn-sm" type="button" style={{ width: 'auto', flex: 1 }} onClick={() => { load(range); setShowFilter(false); }}>Apply</button>
        </div>
      </BottomSheet>
    </section>
  );
}
