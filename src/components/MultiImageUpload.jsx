import { useRef } from 'react';
import { X, Plus } from 'lucide-react';

let uid = 0;

/**
 * Admin gallery picker (multiple images) — same deferred-upload pattern as
 * ImageUpload: picking files only creates local previews, nothing is sent
 * to the server until the parent's save handler actually uploads the
 * pending ones. `items` is a list of either { id, url } (already saved) or
 * { id, file, previewUrl } (newly picked, not yet uploaded).
 */
export default function MultiImageUpload({ items, onChange, label = 'Gallery Images' }) {
  const inputRef = useRef(null);

  function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const added = files.map((file) => ({ id: ++uid, file, previewUrl: URL.createObjectURL(file) }));
    onChange([...items, ...added]);
    e.target.value = '';
  }

  function remove(id) {
    const item = items.find((it) => it.id === id);
    if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
    onChange(items.filter((it) => it.id !== id));
  }

  return (
    <div className="image-upload full">
      <span className="filter-sheet-label" style={{ display: 'block', marginBottom: 8 }}>{label}</span>
      <div className="multi-image-grid">
        {items.map((it) => (
          <div className="multi-image-item" key={it.id}>
            <img src={it.previewUrl || it.url} alt="" />
            <button type="button" className="multi-image-remove" onClick={() => remove(it.id)} aria-label="Remove image">
              <X className="ico-svg" />
            </button>
          </div>
        ))}
        <button type="button" className="multi-image-add" onClick={() => inputRef.current?.click()}>
          <Plus className="ico-svg" />
        </button>
      </div>
      {items.some((it) => it.file) && (
        <p style={{ fontSize: '0.74rem', color: 'var(--ink-faint)', marginTop: 6 }}>New images will upload when you save.</p>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={handleFiles} />
    </div>
  );
}
