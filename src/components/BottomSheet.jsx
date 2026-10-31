import { useEffect } from 'react';

/**
 * Edit forms / delete confirmations across the admin panel — a centred
 * modal on desktop that becomes a true slide-up-from-the-bottom sheet
 * on mobile (see `.bottom-sheet*` rules in style.css).
 */
export default function BottomSheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="bottom-sheet-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bottom-sheet">
        {title && (
          <div className="bottom-sheet-head">
            <h3>{title}</h3>
            <button type="button" className="modal-close" style={{ position: 'static' }} aria-label="Close" onClick={onClose}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
