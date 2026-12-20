import { useEffect, useState } from 'react';
import { MapPin, Star, Pencil, Trash2 } from 'lucide-react';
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
          <button type="button" className="btn btn-primary" style={{ marginBottom: 22 }} onClick={() => setForm({ ...EMPTY })}>
            + Add New Address
          </button>

          {loaded && !addresses.length && (
            <div className="empty-state">
              <MapPin className="ico-svg" />
              <p>You haven't saved a delivery address yet. Add one to start checking out.</p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {addresses.map((a) => (
              <div className="form-card reveal" style={{ padding: 22 }} key={a.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span className="eyebrow-badge sky" style={{ fontSize: '0.72rem' }}>{a.label}</span>
                      {!!Number(a.is_default) && (
                        <span className="eyebrow-badge peach" style={{ fontSize: '0.72rem' }}><Star className="ico-svg" /> Default</span>
                      )}
                    </div>
                    <strong>{a.name}</strong>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', margin: '4px 0 0' }}>
                      {a.line}, {a.city}, {a.state} - {a.pin}
                    </p>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', margin: '2px 0 0' }}>{a.phone}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                    <button type="button" className="admin-mini-btn" onClick={() => setForm({ ...a })}>
                      <Pencil className="ico-svg" />
                    </button>
                    <button type="button" className="admin-mini-btn" onClick={() => setConfirmDelete(a)}>
                      <Trash2 className="ico-svg" />
                    </button>
                  </div>
                </div>
                {!Number(a.is_default) && (
                  <button type="button" className="admin-mini-btn" style={{ marginTop: 12 }} onClick={() => makeDefault(a)}>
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
            <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 10 }} disabled={saving || !form.state}>
              {saving ? 'Saving…' : 'Save Address'}
            </button>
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
