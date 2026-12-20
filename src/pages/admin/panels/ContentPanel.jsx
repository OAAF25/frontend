import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../../api/client';
import CustomSelect from '../../../components/CustomSelect';
import BottomSheet from '../../../components/BottomSheet';
import Pagination from '../../../components/Pagination';
import ImageUpload from '../../../components/ImageUpload';

const PER_PAGE = 8;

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
    hasSearch: true,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'slug', label: 'Slug (e.g. keychain — must match the products’ category)' },
      { key: 'subtitle', label: 'Subtitle (e.g. From ₹15/pc)' },
      { key: 'image_url', label: 'Image', type: 'image' },
      { key: 'link', label: 'Link (e.g. shop.html#keychain)' },
    ],
  },
  gallery: {
    title: 'See Them in Action',
    titleField: 'title',
    subField: 'subtitle',
    hasSearch: true,
    fields: [
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle' },
      { key: 'image_url', label: 'Image', type: 'image' },
    ],
  },
  testimonials: {
    title: 'Customer Love',
    titleField: 'customer_name',
    subField: 'product_name',
    hasSearch: true,
    fields: [
      { key: 'customer_name', label: 'Customer name' },
      { key: 'initials', label: 'Initials (e.g. AS)' },
      { key: 'product_name', label: 'Product name' },
      { key: 'rating', label: 'Rating', type: 'select', options: [5, 4, 3, 2, 1] },
      { key: 'review_text', label: 'Testimonial text', type: 'textarea', full: true },
    ],
  },
  instagram_reels: {
    title: 'Instagram Reels',
    titleField: 'reel_id',
    subField: 'caption',
    hasSearch: true,
    fields: [
      { key: 'reel_id', label: 'Reel ID (from the instagram.com/reel/XXXXX/ URL)' },
      { key: 'caption', label: 'Caption (optional, used as the embed title)' },
    ],
  },
};

export default function ContentPanel({ section }) {
  const meta = SECTION_META[section];
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [search, setSearch] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [page, setPage] = useState(1);
  const [imageFile, setImageFile] = useState(null); // pending file for the section's `image` field, uploaded only on save
  const [saving, setSaving] = useState(false);

  function load() {
    api.get(`/admin/content/${section}`).then((r) => setItems(r.data[section]));
  }

  useEffect(load, [section]);
  useEffect(() => { setPage(1); }, [section, search]);

  const imageField = meta.fields.find((f) => f.type === 'image');

  async function saveForm(e) {
    e.preventDefault();
    setSaving(true);
    try {
      let payload = { ...form, priority: form.priority || items.length + 1, is_enabled: form.id ? form.is_enabled : 1 };

      if (imageField && imageFile) {
        const fd = new FormData();
        fd.append('image', imageFile);
        const { data } = await api.post('/admin/upload', fd);
        payload = { ...payload, [imageField.key]: data.url };
      }

      if (payload.id) {
        const { id, ...rest } = payload;
        await api.put(`/admin/content/${section}/${id}`, rest);
      } else {
        await api.post(`/admin/content/${section}`, payload);
      }
      setForm(null);
      setImageFile(null);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    await api.delete(`/admin/content/${section}/${item.id}`);
    setConfirmDelete(null);
    load();
  }

  async function toggleEnabled(item) {
    await api.put(`/admin/content/${section}/${item.id}`, { is_enabled: item.is_enabled ? 0 : 1 });
    load();
  }

  async function setPriority(item, priority) {
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, priority } : i)));
    await api.put(`/admin/content/${section}/${item.id}`, { priority });
  }

  const filtered = search
    ? items.filter((item) =>
        `${item[meta.titleField] || ''} ${item[meta.subField] || ''}`.toLowerCase().includes(search.toLowerCase())
      )
    : items;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="admin-panel active" data-panel={section}>
      <div className="admin-panel-head">
        <h2>{meta.title}</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({}); setImageFile(null); }}>+ Add Item</button>
      </div>

      {meta.hasSearch && (
        <div className="admin-search-box">
          <Search className="ico-svg" />
          <input placeholder={`Search ${section}`} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      )}

      {paged.map((item) => (
        <div className="admin-item-row" key={item.id}>
          {item.image_url
            ? <img src={item.image_url} alt="" />
            : <div style={{ width: 54, height: 54, borderRadius: 10, background: 'var(--cream-soft)', flexShrink: 0 }}></div>}
          <div className="info">
            <strong>{item[meta.titleField]}{!item.is_enabled ? ' (hidden)' : ''}</strong>
            <span>{item[meta.subField]}</span>
          </div>
          <div className="ctrls">
            <label style={{ fontSize: '0.7rem', color: 'var(--ink-faint)', display: 'flex', alignItems: 'center', gap: 4 }}>
              Priority <input type="number" value={item.priority || 1} onChange={(e) => setPriority(item, Number(e.target.value) || 1)} />
            </label>
            <label style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 4 }}>
              <input type="checkbox" checked={!!item.is_enabled} onChange={() => toggleEnabled(item)} /> Show
            </label>
            <button className="admin-mini-btn" onClick={() => { setForm(item); setImageFile(null); }}>Edit</button>
            <button className="admin-mini-btn" onClick={() => setConfirmDelete(item)}>Delete</button>
          </div>
        </div>
      ))}
      {!filtered.length && (
        <p style={{ color: 'var(--ink-faint)', marginBottom: 16 }}>{search ? 'No matches found.' : 'Nothing added yet.'}</p>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      <BottomSheet open={!!form} onClose={() => { setForm(null); setImageFile(null); }} title={form?.id ? 'Edit Item' : 'Add New Item'}>
        {form && (
          <form onSubmit={saveForm}>
            <div className="bottom-sheet-scroll admin-inline-form">
              {meta.fields.map((f) => {
                if (f.type === 'image') {
                  return (
                    <ImageUpload
                      key={`${f.key}-${form.id || 'new'}`} label={f.label}
                      value={form[f.key] || ''}
                      onFileSelect={setImageFile}
                      onRemove={() => { setImageFile(null); setForm({ ...form, [f.key]: '' }); }}
                    />
                  );
                }
                if (f.type === 'textarea') {
                  return (
                    <textarea
                      key={f.key} className={f.full ? 'full' : ''} placeholder={f.label}
                      value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    />
                  );
                }
                if (f.type === 'select') {
                  return (
                    <CustomSelect
                      key={f.key}
                      value={String(form[f.key] || f.options[0])}
                      onChange={(v) => setForm({ ...form, [f.key]: Number(v) })}
                      options={f.options.map((o) => [String(o), String(o)])}
                    />
                  );
                }
                return (
                  <input
                    key={f.key}
                    className={f.full ? 'full' : ''}
                    placeholder={f.label}
                    value={form[f.key] || ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  />
                );
              })}
            </div>
            <div className="bottom-sheet-footer">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving…' : form.id ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>

      <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Item">
        {confirmDelete && (
          <div className="bottom-sheet-confirm">
            <p>Delete <strong>{confirmDelete[meta.titleField]}</strong>? This can't be undone.</p>
            <div className="bottom-sheet-confirm-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" style={{ background: 'var(--rose-dark)' }} onClick={() => remove(confirmDelete)}>Delete</button>
            </div>
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
