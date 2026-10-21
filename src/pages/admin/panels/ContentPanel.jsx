import { useEffect, useState } from 'react';
import api from '../../../api/client';

/**
 * One component for Shop by Category, See Them in Action, and Customer
 * Love — same idea as the backend's ContentController and the static
 * demo's js/admin.js CONTENT_KEY/renderGenericSection: a `section` +
 * `fields` config swaps in the right table instead of three near-duplicate
 * panels.
 */
const SECTION_META = {
  categories: {
    title: 'Shop by Category',
    titleField: 'title',
    subField: 'subtitle',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle (e.g. From ₹15/pc)' },
      { key: 'image_url', label: 'Image path' },
      { key: 'link', label: 'Link (e.g. shop.html#keychain)' },
    ],
  },
  gallery: {
    title: 'See Them in Action',
    titleField: 'title',
    subField: 'subtitle',
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle' },
      { key: 'image_url', label: 'Image path' },
    ],
  },
  testimonials: {
    title: 'Customer Love',
    titleField: 'customer_name',
    subField: 'product_name',
    fields: [
      { key: 'customer_name', label: 'Customer name' },
      { key: 'initials', label: 'Initials (e.g. AS)' },
      { key: 'product_name', label: 'Product name' },
      { key: 'review_text', label: 'Review text' },
      { key: 'rating', label: 'Rating (1-5)' },
    ],
  },
};

export default function ContentPanel({ section }) {
  const meta = SECTION_META[section];
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);

  function load() {
    api.get(`/admin/content/${section}`).then((r) => setItems(r.data[section]));
  }

  useEffect(load, [section]);

  async function saveForm(e) {
    e.preventDefault();
    const payload = { ...form, priority: form.priority || items.length + 1, is_enabled: 1 };
    if (payload.id) {
      const { id, ...rest } = payload;
      await api.put(`/admin/content/${section}/${id}`, rest);
    } else {
      await api.post(`/admin/content/${section}`, payload);
    }
    setForm(null);
    load();
  }

  async function remove(item) {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/admin/content/${section}/${item.id}`);
    load();
  }

  async function toggleEnabled(item) {
    await api.put(`/admin/content/${section}/${item.id}`, { is_enabled: item.is_enabled ? 0 : 1 });
    load();
  }

  return (
    <section className="admin-panel" data-panel={section}>
      <div className="admin-panel-head">
        <h2>{meta.title}</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setForm({})}>+ Add Item</button>
      </div>

      {form && (
        <div className="admin-card">
          <h3 style={{ fontSize: '0.98rem', marginBottom: 14 }}>{form.id ? 'Edit Item' : 'Add New Item'}</h3>
          <form onSubmit={saveForm} className="admin-inline-form">
            {meta.fields.map((f) => (
              <input
                key={f.key}
                className={f.key === 'review_text' ? 'full' : ''}
                placeholder={f.label}
                value={form[f.key] || ''}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              />
            ))}
            <button type="submit" className="btn btn-primary btn-sm full">Save</button>
          </form>
        </div>
      )}

      {items.map((item) => (
        <div className="admin-item-row" key={item.id}>
          {item.image_url && <img src={item.image_url} alt="" />}
          <div className="info">
            <strong>{item[meta.titleField]}{!item.is_enabled ? ' (hidden)' : ''}</strong>
            <span>{item[meta.subField]}</span>
          </div>
          <div className="ctrls">
            <label style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={!!item.is_enabled} onChange={() => toggleEnabled(item)} /> Show
            </label>
            <button className="admin-mini-btn" onClick={() => setForm(item)}>Edit</button>
            <button className="admin-mini-btn" onClick={() => remove(item)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
