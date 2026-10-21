import { createContext, useContext, useState } from 'react';

const QuickViewContext = createContext(null);

/** Tracks which product's quick-view modal is open, so any ProductCard anywhere can trigger it. */
export function QuickViewProvider({ children }) {
  const [product, setProduct] = useState(null);
  return (
    <QuickViewContext.Provider value={{ product, open: setProduct, close: () => setProduct(null) }}>
      {children}
    </QuickViewContext.Provider>
  );
}

export function useQuickView() {
  return useContext(QuickViewContext);
}
