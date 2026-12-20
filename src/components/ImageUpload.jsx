import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

/**
 * Admin image picker. Picking a file does NOT upload it — it only creates
 * a local preview and hands the raw File up via onFileSelect. The actual
 * upload happens in the parent's save handler, so cancelling the form (or
 * never hitting Save) never leaves an orphaned file on the server.
 */
export default function ImageUpload({ value, onFileSelect, onRemove, label = 'Image' }) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    onFileSelect(file);
    e.target.value = '';
  }

  function handleRemove() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    onRemove();
  }

  const displayUrl = previewUrl || value;

  return (
    <div className="image-upload full">
      <div className="image-upload-row">
        <button type="button" className="image-upload-preview" onClick={() => inputRef.current?.click()} aria-label={`Choose ${label}`}>
          {displayUrl ? <img src={displayUrl} alt="" /> : <ImageIcon className="ico-svg" />}
        </button>
        <div className="image-upload-info">
          <button type="button" className="admin-mini-btn" onClick={() => inputRef.current?.click()}>
            {displayUrl ? 'Replace Image' : 'Upload Image'}
          </button>
          {displayUrl && (
            <button type="button" className="admin-mini-btn" onClick={handleRemove}>Remove</button>
          )}
        </div>
      </div>
      {previewUrl && <p style={{ fontSize: '0.74rem', color: 'var(--ink-faint)', marginTop: 6 }}>Will upload when you save.</p>}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={handleFile} />
    </div>
  );
}
