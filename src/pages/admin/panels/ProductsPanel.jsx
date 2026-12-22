import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../../api/client';
import CustomSelect from '../../../components/CustomSelect';
import BottomSheet from '../../../components/BottomSheet';
import Pagination from '../../../components/Pagination';
import ImageUpload from '../../../components/ImageUpload';
import MultiImageUpload from '../../../components/MultiImageUpload';
import { useToast } from '../../../context/ToastContext';

const PER_PAGE = 8;

const EMPTY = {
  name: '', category_id: '', price: '', gst_rate: 18, hsn_code: '', bulk_price: '', image_url: '', description: '', badge_tag: 'None',
  color: '', color_label: '', color_hex: '#6A3FA0', size: '', sizes: '', rating: 4.8, reviews_count: 0, weight_grams: 150,
};

let galleryUid = 0;

export default function ProductsPanel() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null = hidden, object = open (new or editing)
  const [galleryItems, setGalleryItems] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [page, setPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  function load() {
    api.get('/admin/products').then((r) => setProducts(r.data.products));
  }

  useEffect(load, []);
  useEffect(() => {
    api.get('/admin/content/categories').then((r) => setCategories(r.data.categories));
  }, []);

  function openEdit(p) {
    setForm({
      ...p,
      category_id: p.category_id != null ? String(p.category_id) : '',
      sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : JSON.parse(p.sizes || '[]').join(', '),
    });
    const gallery = Array.isArray(p.gallery) ? p.gallery : JSON.parse(p.gallery || '[]');
    setGalleryItems(gallery.map((url) => ({ id: ++galleryUid, url })));
  }

  async function saveForm(e) {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = form.image_url;
      if (form.image_file) {
        const fd = new FormData();
        fd.append('image', form.image_file);
        const { data } = await api.post('/admin/upload', fd);
        imageUrl = data.url;
      }

      const galleryUrls = [];
      for (const item of galleryItems) {
        if (item.file) {
          const fd = new FormData();
          fd.append('image', item.file);
          const { data } = await api.post('/admin/upload', fd);
          galleryUrls.push(data.url);
        } else {
          galleryUrls.push(item.url);
        }
      }

      const { image_file, ...rest } = form;
      const payload = {
        ...rest, image_url: imageUrl, gallery: galleryUrls,
        sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      };
      const wasEdit = !!form.id;
      if (wasEdit) {
        await api.put(`/admin/products/${form.id}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      setForm(null);
      load();
      showToast(wasEdit ? 'Product updated' : 'Product added', 'fa-circle-check');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save the product.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleHidden(p) {
    await api.put(`/admin/products/${p.id}/visibility`, { hidden: !p.is_hidden });
    load();
  }

  async function remove(p) {
    await api.delete(`/admin/products/${p.id}`);
    setConfirmDelete(null);
    load();
    showToast('Product deleted', 'fa-trash');
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  useEffect(() => { setPage(1); }, [search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <section className="admin-panel active" data-panel="products">
      <div className="admin-panel-head">
        <h2>Products</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setForm({ ...EMPTY }); setGalleryItems([]); }}>+ Add Product</button>
      </div>
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', marginBottom: 16 }}>Every product can be fully edited, hidden from the shop, or removed.</p>

      <BottomSheet open={!!form} onClose={() => { setForm(null); setGalleryItems([]); }} title={form?.id ? 'Edit Product' : 'Add New Product'}>
        {form && (
          <form onSubmit={saveForm}>
            <div className="bottom-sheet-scroll admin-inline-form">
              <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <CustomSelect
                value={form.category_id || ''} onChange={(v) => setForm({ ...form, category_id: v })}
                options={[['', 'Select category'], ...categories.map((c) => [String(c.id), c.title])]}
              />
              <input placeholder="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              <input placeholder="Bulk price (₹)" type="number" value={form.bulk_price} onChange={(e) => setForm({ ...form, bulk_price: e.target.value })} />
              <input placeholder="GST rate % (e.g. 18)" type="number" step="0.01" min="0" max="28" value={form.gst_rate} onChange={(e) => setForm({ ...form, gst_rate: e.target.value })} required />
              <input placeholder="HSN code (optional)" value={form.hsn_code || ''} onChange={(e) => setForm({ ...form, hsn_code: e.target.value })} />
              <ImageUpload
                key={form.id || 'new'}
                value={form.image_url}
                onFileSelect={(file) => setForm({ ...form, image_file: file })}
                onRemove={() => setForm({ ...form, image_file: null, image_url: '' })}
                label="product image"
              />
              <MultiImageUpload
                items={galleryItems}
                onChange={setGalleryItems}
                label="Gallery Images (shown in Quick View, optional)"
              />
              <input placeholder="Colour key (e.g. purple)" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              <input placeholder="Colour label (e.g. Royal Purple)" value={form.color_label} onChange={(e) => setForm({ ...form, color_label: e.target.value })} />
              <div className="admin-color-field">
                <span className="admin-color-swatch" style={{ background: form.color_hex || '#cccccc' }}>
                  <input type="color" value={form.color_hex || '#cccccc'} onChange={(e) => setForm({ ...form, color_hex: e.target.value })} aria-label="Pick colour" />
                </span>
                <input placeholder="#6A3FA0" value={form.color_hex} onChange={(e) => setForm({ ...form, color_hex: e.target.value })} />
              </div>
              <input placeholder="Default size (e.g. 7 x 5.5 cm)" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
              <input className="full" placeholder="Size options, comma-separated (e.g. 7 x 5.5 cm, 9 x 7 cm)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
              <input placeholder="Rating (e.g. 4.8)" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
              <input placeholder="Review count" type="number" min="0" value={form.reviews_count} onChange={(e) => setForm({ ...form, reviews_count: e.target.value })} />
              <input placeholder="Weight per piece (grams)" type="number" min="1" value={form.weight_grams} onChange={(e) => setForm({ ...form, weight_grams: e.target.value })} />
              <textarea className="full" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <CustomSelect
                value={form.badge_tag} onChange={(v) => setForm({ ...form, badge_tag: v })}
                options={[['None', 'No badge'], ['New', 'New'], ['Bestseller', 'Bestseller']]}
              />
            </div>
            <div className="bottom-sheet-footer">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                {saving ? 'Saving…' : form.id ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>

      <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Product">
        {confirmDelete && (
          <div className="bottom-sheet-confirm">
            <p>Delete <strong>{confirmDelete.name}</strong>? This can't be undone.</p>
            <div className="bottom-sheet-confirm-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" style={{ background: 'var(--rose-dark)' }} onClick={() => remove(confirmDelete)}>Delete</button>
            </div>
          </div>
        )}
      </BottomSheet>

      <div className="admin-search-box">
        <Search className="ico-svg" />
        <input placeholder="Search products" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {paged.map((p) => (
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
            <button className="admin-mini-btn" onClick={() => setConfirmDelete(p)}>Delete</button>
          </div>
        </div>
      ))}
      {!filtered.length && (
        <p style={{ color: 'var(--ink-faint)' }}>{search ? 'No products match your search.' : 'No products found.'}</p>
      )}
      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </section>
  );
}
