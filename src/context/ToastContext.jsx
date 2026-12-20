import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, ShoppingCart, RotateCcw, Mail, Trash2 } from 'lucide-react';

const ToastContext = createContext(null);

// Callers pass a Font-Awesome-style slug (historical API, kept so call
// sites didn't need to change) — mapped here to the matching lucide icon.
const TOAST_ICONS = {
  'fa-circle-check': CheckCircle2,
  'fa-cart-shopping': ShoppingCart,
  'fa-rotate-left': RotateCcw,
  'fa-envelope': Mail,
  'fa-trash': Trash2,
};

/** Same `.toast-wrap`/`.toast` markup/animation as the demo's showToast() in main.js. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const showToast = useCallback((message, icon = 'fa-circle-check') => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, icon, out: false }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, out: true } : t)));
    }, 2200);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2550);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-wrap">
        {toasts.map((t) => {
          const Icon = TOAST_ICONS[t.icon] || CheckCircle2;
          return (
            <div className={`toast${t.out ? ' out' : ''}`} key={t.id}>
              <Icon className="ico-svg" /> {t.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
