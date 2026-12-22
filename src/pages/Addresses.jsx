import { useEffect, useState } from 'react';
import { MapPin, Pencil, Trash2 } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import BottomSheet from '../components/BottomSheet';
import CustomSelect from '../components/CustomSelect';
import api from '../api/client';
import useSEO from '../hooks/useSEO';
import { useToast } from '../context/ToastContext';
import INDIA_STATES from '../constants/indiaStates';

const EMPTY = { label: 'Home', name: '', phone: '', line: '', city: '', state: '', pin: '' };
const STATE_OPTIONS = INDIA_STATES.map((s) => [s, s]);

export default function Addresses() {
  useSEO({ title: 'My Addresses', noindex: true, path: '/account/addresses' });
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(null); // null = hidden, object = open (new or editing)
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  function load() {
    api.get('/addresses').then(({ data }) => { setAddresses(data.addresses); setLoaded(true); });
  }

  useEffect(load, []);

  async function saveForm(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const wasEdit = !!form.id;
      if (wasEdit) {
        await api.put(`/addresses/${form.id}`, form);
      } else {
        await api.post('/addresses', form);
      }
      setForm(null);
      load();
      showToast(wasEdit ? 'Address updated' : 'Address added', 'fa-circle-check');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not save this address.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(addr) {
    try {
      await api.delete(`/addresses/${addr.id}`);
      setConfirmDelete(null);
      load();
      showToast('Address deleted', 'fa-circle-check');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not delete this address.');
    }
  }

  async function makeDefault(addr) {
    await api.put(`/addresses/${addr.id}/default`);
    load();
  }

  return (
    <Layout>
      <PageHeader crumb="My Addresses" eyebrow="Your account" title="Delivery Addresses" />

      <section className="section-pad-sm">
        <div className="container" style={{ maxWidth: 820 }}>
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <button type="button" className="btn btn-primary" onClick={() => setForm({ ...EMPTY })}>
              + Add New Address
            </button>
          </div>

          {loaded && !addresses.length && (
            <div className="empty-state">
              <MapPin className="ico-svg" />
              <p>You haven't saved a delivery address yet. Add one to start checking out.</p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {addresses.map((a) => (
              <div className="form-card reveal" style={{ padding: '20px 22px' }} key={a.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                      <span className="eyebrow-badge sky" style={{ fontSize: '0.72rem' }}>{a.label}</span>
                    </div>
                    <strong style={{ fontSize: '1.02rem', display: 'block', marginBottom: 4 }}>{a.name}</strong>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>
                      {a.line}, {a.city}, {a.state}, {a.pin}
                    </p>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', margin: '2px 0 0' }}>{a.phone}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Edit address" onClick={() => setForm({ ...a })}>
                      <Pencil className="ico-svg" style={{ width: 16, height: 16 }} />
                    </button>
                    <button type="button" className="icon-btn" style={{ width: 36, height: 36 }} aria-label="Delete address" onClick={() => setConfirmDelete(a)}>
                      <Trash2 className="ico-svg" style={{ width: 16, height: 16 }} />
                    </button>
                  </div>
                </div>
                {!Number(a.is_default) && (
                  <button type="button" className="admin-mini-btn" style={{ marginTop: 14 }} onClick={() => makeDefault(a)}>
                    Set as Default
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <BottomSheet open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit Address' : 'Add New Address'}>
        {form && (
          <form onSubmit={saveForm}>
            <div className="bottom-sheet-scroll">
              <div className="form-field">
                <label>Label</label>
                <input type="text" placeholder="Home, Work, etc." required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Full Name</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Phone</label>
                <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Address</label>
                <textarea placeholder="House no., street, area" required value={form.line} onChange={(e) => setForm({ ...form, line: e.target.value })}></textarea>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label>City</label>
                  <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Pincode</label>
                  <input type="text" required value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} />
                </div>
              </div>
              <div className="form-field">
                <label>State</label>
                <CustomSelect
                  value={form.state}
                  onChange={(v) => setForm({ ...form, state: v })}
                  options={[['', 'Select a state'], ...STATE_OPTIONS]}
                  ariaLabel="State"
                />
              </div>
            </div>
            <div className="bottom-sheet-footer">
              <button type="submit" className="btn btn-primary" disabled={saving || !form.state}>
                {saving ? 'Saving…' : 'Save Address'}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>

      <BottomSheet open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Address">
        {confirmDelete && (
          <div style={{ padding: '0 28px 28px' }}>
            <p>Delete this address? This can't be undone.</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" style={{ background: 'var(--rose-dark)' }} onClick={() => remove(confirmDelete)}>Delete</button>
            </div>
          </div>
        )}
      </BottomSheet>
    </Layout>
  );
}
