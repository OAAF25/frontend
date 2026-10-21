import { useEffect, useRef } from 'react';

/**
 * Same odometer-style count-down-into-place animation as main.js's
 * animateCounter() — starts above the target (target*2.4) and eases down
 * to it over 1400ms once scrolled into view, instead of a static number.
 */
export default function AnimatedCounter({ count, suffix = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const target = count;
    const isInt = target % 1 === 0;
    el.textContent = '0' + suffix;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.unobserve(el);
          const startVal = isInt ? Math.ceil(target * 2.4) : +(target * 2.4).toFixed(1);
          const dur = 1400;
          const start = performance.now();
          function tick(now) {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            const current = startVal - (startVal - target) * eased;
            const val = isInt ? Math.ceil(current) : current.toFixed(1);
            el.textContent = val + suffix;
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = (isInt ? target : target.toFixed(1)) + suffix;
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [count, suffix]);

  return <strong ref={ref}>0{suffix}</strong>;
}
