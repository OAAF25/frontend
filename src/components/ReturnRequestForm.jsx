import { useRef, useState } from 'react';
import { X, Plus } from 'lucide-react';
import api from '../api/client';
import CustomSelect from './CustomSelect';

const REASONS = ['Damaged', 'Defective', 'Incorrect Item', 'Other'];

/** Return/exchange request form for one delivered order item — shown inside a BottomSheet from OrderDetail. */
export default function ReturnRequestForm({ item, orderCode, onDone, onCancel }) {
  const [type, setType] = useState('Return');
  const [reason, setReason] = useState('Damaged');
  const [description, setDescription] = useState('');
  const [requestedSize, setRequestedSize] = useState('');
  const [requestedNote, setRequestedNote] = useState('');
  const [photos, setPhotos] = useState([]); // [{ id, file, previewUrl }]
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const uidRef = useRef(0);

  function addPhotos(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const room = 5 - photos.length;
    const added = files.slice(0, room).map((file) => ({ id: ++uidRef.current, file, previewUrl: URL.createObjectURL(file) }));
    setPhotos((prev) => [...prev, ...added]);
    e.target.value = '';
  }

  function removePhoto(id) {
    setPhotos((prev) => {
      const found = prev.find((p) => p.id === id);
      if (found) URL.revokeObjectURL(found.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!description.trim()) {
      setError('Please describe the issue.');
      return;
    }
    if (!photos.length) {
      setError('Please attach at least one photo.');
      return;
    }
    setSubmitting(true);
    try {
      const photoUrls = [];
      for (const p of photos) {
        const fd = new FormData();
        fd.append('image', p.file);
        const { data } = await api.post('/uploads/return-photo', fd);
        photoUrls.push(data.url);
      }
      await api.post(`/orders/${orderCode}/returns`, {
        type,
        order_item_id: item.id,
        reason,
        description: description.trim(),
        photos: photoUrls,
        requested_size: type === 'Exchange' ? requestedSize.trim() || null : null,
        requested_note: type === 'Exchange' ? requestedNote.trim() || null : null,
      });
      onDone();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit the request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="bottom-sheet-scroll">
      <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', marginBottom: 14 }}>
        For <strong>{item.product_name}</strong> — damaged, defective or incorrect items only, within 7 days of delivery.
      </p>

      <div className="pay-methods" style={{ marginBottom: 14 }}>
        <label className="pay-method">
          <input type="radio" name="return-type" value="Return" checked={type === 'Return'} onChange={() => setType('Return')} />
          <span><span className="pm-name">Return</span><span className="pm-note">Refund to original payment method</span></span>
        </label>
        <label className="pay-method">
          <input type="radio" name="return-type" value="Exchange" checked={type === 'Exchange'} onChange={() => setType('Exchange')} />
          <span><span className="pm-name">Exchange</span><span className="pm-note">Swap for a different size/color</span></span>
        </label>
      </div>

      <div className="form-field">
        <label>Reason</label>
        <CustomSelect value={reason} onChange={setReason} options={REASONS.map((r) => [r, r])} ariaLabel="Reason" />
      </div>

      <div className="form-field">
        <label>Describe the issue</label>
        <textarea rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's wrong with the item?" />
      </div>

      {type === 'Exchange' && (
        <>
          <div className="form-field">
            <label>Desired size (optional)</label>
            <input type="text" value={requestedSize} onChange={(e) => setRequestedSize(e.target.value)} placeholder="e.g. 9 x 7 cm" />
          </div>
          <div className="form-field">
            <label>Desired color/variant (optional)</label>
            <input type="text" value={requestedNote} onChange={(e) => setRequestedNote(e.target.value)} placeholder="e.g. Ocean Blue instead of Purple" />
          </div>
        </>
      )}

      <div className="form-field">
        <label>Photos of the item (required, up to 5)</label>
        <div className="multi-image-grid">
          {photos.map((p) => (
            <div className="multi-image-item" key={p.id}>
              <img src={p.previewUrl} alt="" />
              <button type="button" className="multi-image-remove" onClick={() => removePhoto(p.id)} aria-label="Remove photo">
                <X className="ico-svg" />
              </button>
            </div>
          ))}
          {photos.length < 5 && (
            <button type="button" className="multi-image-add" onClick={() => inputRef.current?.click()}>
              <Plus className="ico-svg" />
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={addPhotos} />
      </div>

      {error && <p style={{ color: 'var(--rose-dark)', fontSize: '0.84rem' }}>{error}</p>}
    </div>

      <div className="bottom-sheet-footer" style={{ display: 'flex', gap: 10 }}>
        <button type="button" className="btn btn-outline" style={{ width: 'auto', flex: 1 }} onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" style={{ width: 'auto', flex: 1 }} disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit'}
        </button>
      </div>
    </form>
  );
}
