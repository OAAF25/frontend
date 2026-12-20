import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Filter, Search, ChevronRight } from 'lucide-react';
import api from '../../../api/client';
import StatusBadge from '../../../components/StatusBadge';
import CustomSelect from '../../../components/CustomSelect';
import Pagination from '../../../components/Pagination';
import BottomSheet from '../../../components/BottomSheet';

const PER_PAGE = 8;

export default function OrdersPanel() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({ status: '', from: '', to: '' });
  const [page, setPage] = useState(1);

  function load(params = filters) {
    api.get('/admin/orders', { params: { ...params, search } }).then((r) => setOrders(r.data.orders));
    setPage(1);
  }

  useEffect(() => { load(filters); }, [search]);

  const totalPages = Math.max(1, Math.ceil(orders.length / PER_PAGE));
  const paged = orders.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="admin-panel active" data-panel="orders">
      <div className="admin-panel-head">
        <h2>Orders</h2>
        <button className="admin-filter-btn" type="button" aria-label="Filter orders" onClick={() => setShowFilter(true)}>
          <Filter className="ico-svg" />
        </button>
      </div>

      <div className="admin-search-box">
        <Search className="ico-svg" />
        <input placeholder="Search by Order ID" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="sales-row-list">
        {paged.map((o) => (
          <div className="sales-row" key={o.id} onClick={() => navigate(`/admin/orders/${o.order_code}`, { state: { fromTab: 'orders' } })}>
            <img className="sms-thumb" src={o.items[0]?.product_image || '/images/placeholder.jpeg'} alt="" />
            <div className="sms-info">
              <span className="sms-id">{o.order_code}</span>
              <span className="sms-meta">{o.user_name} · {new Date(o.placed_at).toLocaleDateString('en-IN')} · ₹{o.total_amount}</span>
            </div>
            <StatusBadge status={o.status} />
            <ChevronRight className="ico-svg sms-chevron" />
          </div>
        ))}
        {!orders.length && (
          <p style={{ textAlign: 'center', color: 'var(--ink-faint)', padding: 30 }}>
            {search ? 'No orders match that ID.' : 'No orders match this filter.'}
          </p>
        )}
      </div>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <BottomSheet open={showFilter} onClose={() => setShowFilter(false)} title="Filter Orders">
        <div className="bottom-sheet-scroll admin-inline-form" style={{ gridTemplateColumns: '1fr' }}>
          <div className="form-field">
            <label>Status</label>
            <CustomSelect
              value={filters.status} onChange={(v) => setFilters({ ...filters, status: v })}
              options={[['', 'All Statuses'], ...['Placed', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map((s) => [s, s])]}
            />
          </div>
          <div className="form-field"><label>From</label><input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} /></div>
          <div className="form-field"><label>To</label><input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} /></div>
        </div>
        <div className="bottom-sheet-footer" style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline btn-sm" type="button" style={{ width: 'auto', flex: '0 0 auto' }} onClick={() => { const cleared = { status: '', from: '', to: '' }; setFilters(cleared); load(cleared); setShowFilter(false); }}>Clear</button>
          <button className="btn btn-primary btn-sm" type="button" style={{ width: 'auto', flex: 1 }} onClick={() => { load(filters); setShowFilter(false); }}>Apply</button>
        </div>
      </BottomSheet>
    </section>
  );
}
