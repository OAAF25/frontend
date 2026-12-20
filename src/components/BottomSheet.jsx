import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import useScrollLock from '../hooks/useScrollLock';

/**
 * Edit forms / delete confirmations across the admin panel — a centred
 * modal on desktop that becomes a true slide-up-from-the-bottom sheet
 * on mobile (see `.bottom-sheet*` rules in style.css).
 */
export default function BottomSheet({ open, onClose, title, children }) {
  useScrollLock(open);
  const sheetRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Chrome's scroll-anchoring can leave the sheet's scrollable content
  // starting mid-scroll (hiding the first row above the fold) when it
  // slides up — force it back to the top every time the sheet opens.
  useEffect(() => {
    if (!open) return;
    const scrollable = sheetRef.current?.querySelector('.bottom-sheet-scroll, .admin-drawer-body');
    if (scrollable) scrollable.scrollTop = 0;
  }, [open]);

  if (!open) return null;

  return (
    <div className="bottom-sheet-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bottom-sheet" ref={sheetRef}>
        {title && (
          <div className="bottom-sheet-head">
            <h3>{title}</h3>
            <button type="button" className="modal-close" style={{ position: 'static' }} aria-label="Close" onClick={onClose}>
              <X className="ico-svg" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
