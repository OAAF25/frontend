import { useEffect, useState } from 'react';
import api from '../../../api/client';

const EMPTY = {
  name: '', category_id: '', price: '', bulk_price: '', image_url: '', description: '', badge_tag: 'None',
  color: '', color_label: '', color_hex: '#6A3FA0', size: '', sizes: '', rating: 4.8, reviews_count: 0,
};

export default function ProductsPanel() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = hidden, object = open (new or editing)

  function load() {
    api.get('/admin/products').then((r) => setProducts(r.data.products));
  }

  useEffect(load, []);

  function openEdit(p) {
    setForm({ ...p, sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : JSON.parse(p.sizes || '[]').join(', ') });
  }

  async function saveForm(e) {
    e.preventDefault();
    const payload = { ...form, sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean) };
    if (form.id) {
      await api.put(`/admin/products/${form.id}`, payload);
    } else {
      await api.post('/admin/products', payload);
    }
    setForm(null);
    load();
  }

  async function toggleHidden(p) {
    await api.put(`/admin/products/${p.id}/visibility`, { hidden: !p.is_hidden });
    load();
  }

  async function remove(p) {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/admin/products/${p.id}`);
    load();
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="admin-panel" data-panel="products">
      <div className="admin-panel-head">
        <h2>Products</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setForm({ ...EMPTY })}>+ Add Product</button>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>Built-in products can be hidden from the shop but not edited here. Products you add can be fully edited or removed.</p>

      {form && (
        <div className="admin-card">
          <h3 style={{ fontSize: '0.98rem', marginBottom: 14 }}>{form.id ? 'Edit Product' : 'Add New Product'}</h3>
          <form onSubmit={saveForm} className="admin-inline-form">
            <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            <input placeholder="Bulk price (₹)" type="number" value={form.bulk_price} onChange={(e) => setForm({ ...form, bulk_price: e.target.value })} />
            <input placeholder="Image path" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
            <input placeholder="Colour key (e.g. purple)" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
            <input placeholder="Colour label (e.g. Royal Purple)" value={form.color_label} onChange={(e) => setForm({ ...form, color_label: e.target.value })} />
            <input type="color" value={form.color_hex} onChange={(e) => setForm({ ...form, color_hex: e.target.value })} style={{ height: 40 }} />
            <input placeholder="Default size (e.g. 7 x 5.5 cm)" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
            <input className="full" placeholder="Size options, comma-separated (e.g. 7 x 5.5 cm, 9 x 7 cm)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
            <input placeholder="Rating (e.g. 4.8)" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
            <input placeholder="Review count" type="number" min="0" value={form.reviews_count} onChange={(e) => setForm({ ...form, reviews_count: e.target.value })} />
            <textarea className="full" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <select value={form.badge_tag} onChange={(e) => setForm({ ...form, badge_tag: e.target.value })}>
              <option value="None">No badge</option>
              <option value="New">New</option>
              <option value="Bestseller">Bestseller</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm full">Save</button>
          </form>
        </div>
      )}

      <div className="admin-search-box">
        <i className="fa-solid fa-magnifying-glass"></i>
        <input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {filtered.map((p) => (
        <div className="admin-item-row" key={p.id}>
          <img src={p.image_url || '/images/placeholder.jpeg'} alt="" />
          <div className="info">
            <strong>{p.name}{p.is_hidden ? ' (hidden)' : ''}</strong>
            <span>{p.category_title} · ₹{p.price} · {p.rating}★ ({p.reviews_count})</span>
          </div>
          <div className="ctrls">
            <label style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={!p.is_hidden} onChange={() => toggleHidden(p)} /> Show in shop
            </label>
            <button className="admin-mini-btn" onClick={() => openEdit(p)}>Edit</button>
            <button className="admin-mini-btn" onClick={() => remove(p)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
