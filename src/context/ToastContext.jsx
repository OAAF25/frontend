import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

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
        {toasts.map((t) => (
          <div className={`toast${t.out ? ' out' : ''}`} key={t.id}>
            <i className={`fa-solid ${t.icon}`}></i> {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
