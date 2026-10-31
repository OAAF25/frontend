import { useEffect } from 'react';

/**
 * Locks background scroll while `active` is true. `overflow: hidden` alone
 * doesn't stop touch-drag scrolling on mobile Safari/Chrome, so this also
 * pins the body in place and restores the exact scroll position on unlock.
 */
export default function useScrollLock(active) {
  useEffect(() => {
    if (!active) return;
    const scrollY = window.scrollY;
    const body = document.body;
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.overflow = 'hidden';
    return () => {
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, [active]);
}
