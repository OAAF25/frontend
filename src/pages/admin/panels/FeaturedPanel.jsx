import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../../api/client';
import Pagination from '../../../components/Pagination';
import { useToast } from '../../../context/ToastContext';

const PER_PAGE = 8;

/** "Loved by You" — tick which products appear on the homepage featured row, with a priority order. */
export default function FeaturedPanel() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState({}); // productId -> { enabled, priority }
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { showToast } = useToast();

  useEffect(() => {
    Promise.all([api.get('/admin/products'), api.get('/featured')]).then(([allRes, featRes]) => {
      setProducts(allRes.data.products);
      const map = {};
      featRes.data.featured.forEach((f) => { map[f.id] = { enabled: true, priority: f.priority }; });
      setSelected(map);
    });
  }, []);

  function toggle(id) {
    setSelected((prev) => ({
      ...prev,
      [id]: { enabled: !prev[id]?.enabled, priority: prev[id]?.priority || 1 },
    }));
  }

  function setPriority(id, priority) {
    setSelected((prev) => ({ ...prev, [id]: { ...prev[id], priority } }));
  }

  async function save() {
    const items = Object.entries(selected)
      .filter(([, v]) => v.enabled)
      .map(([product_id, v]) => ({ product_id: Number(product_id), priority: v.priority, enabled: true }));
    await api.put('/admin/featured', { items });
    showToast('Featured products saved', 'fa-circle-check');
  }

  const filtered = search
    ? products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  return (
    <section className="admin-panel active" data-panel="featured">
      <div className="admin-panel-head">
        <h2>Loved by You (Homepage Featured Products)</h2>
        <button className="btn btn-primary btn-sm" onClick={save}>Save Order</button>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>Tick the products you want on the homepage "Loved by you" row, and set a priority number (lower shows first).</p>

      <div className="admin-search-box">
        <Search className="ico-svg" />
        <input placeholder="Search products" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
        <div className="admin-item-row" key={p.id}>
          <img src={p.image_url || '/images/placeholder.jpeg'} alt="" />
          <div className="info"><strong>{p.name}</strong><span>{p.category_title} · ₹{p.price}</span></div>
          <div className="ctrls">
            <label style={{ fontSize: '0.7rem', color: 'var(--ink-faint)', display: 'flex', alignItems: 'center', gap: 4 }}>
              Priority <input
                type="number" value={selected[p.id]?.priority || 1}
                onChange={(e) => setPriority(p.id, Number(e.target.value))}
              />
            </label>
            <label style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={!!selected[p.id]?.enabled} onChange={() => toggle(p.id)} /> Featured
            </label>
          </div>
        </div>
      ))}
      {!filtered.length && (
        <p style={{ color: 'var(--ink-faint)' }}>{search ? 'No products match your search.' : 'No products found.'}</p>
      )}
      <Pagination page={page} totalPages={Math.max(1, Math.ceil(filtered.length / PER_PAGE))} onChange={setPage} />
    </section>
  );
}
