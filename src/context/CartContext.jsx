import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'oaa_cart';

/** Same productId::size composite key the demo's cartLines()/rowKey used, so the same product in two sizes is two lines. */
const rowKey = (productId, size) => `${productId}::${size || ''}`;

/**
 * Cart stays in localStorage, same as the static demo's js/demo-data.js —
 * it's a pre-checkout scratchpad, not something the server needs to know
 * about until the customer actually places the order.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addToCart(product, qty = 1) {
    const key = rowKey(product.id, product.size);
    setItems((prev) => {
      const existing = prev.find((i) => i.row_key === key);
      if (existing) {
        return prev.map((i) => (i.row_key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          row_key: key,
          product_id: product.id,
          name: product.name,
          image: product.image_url,
          price: Number(product.price),
          gst_rate: product.gst_rate != null ? Number(product.gst_rate) : 18,
          size: product.size || null,
          qty,
        },
      ];
    });
  }

  function setQty(rowKeyVal, qty) {
    if (qty < 1) return removeFromCart(rowKeyVal);
    setItems((prev) => prev.map((i) => (i.row_key === rowKeyVal ? { ...i, qty } : i)));
  }

  function removeFromCart(rowKeyVal) {
    setItems((prev) => prev.filter((i) => i.row_key !== rowKeyVal));
  }

  function clearCart() {
    setItems([]);
  }

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.length;

  return (
    <CartContext.Provider value={{ items, addToCart, setQty, removeFromCart, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
