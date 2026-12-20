import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import AnnounceBar from './AnnounceBar';
import Header from './Header';
import Footer from './Footer';
import WhatsAppIcon from './WhatsAppIcon';
import QuickViewModal from './QuickViewModal';

// Rows that get mouse drag-to-scroll (same set main.js calls enableDragScroll() on).
const DRAG_SCROLL_SELECTOR =
  '.product-grid, .steps-grid, .value-grid, .contact-info-grid, .review-grid, .chip-row, .insta-reels-row';

// Rows that also auto-advance on their own (initAutoScrollRow in main.js) — each
// selector with its interval in ms, only two distinct intervals are used.
const AUTO_SCROLL_GROUPS = [
  { selector: '.feature-strip, .steps-grid, .value-grid, .contact-info-grid, .review-grid, [data-grid="featured"], [data-grid="new-arrivals"]', interval: 3200 },
  { selector: '.insta-reels-row', interval: 2600 },
];

export default function Layout({ children }) {
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    // .reveal / .reveal-scale start at opacity:0 in style.css and only
    // get their .in class (which fades them in) from this observer —
    // same scroll-reveal behaviour main.js drove on the static demo.
    const els = document.querySelectorAll('.reveal, .reveal-scale');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => observer.observe(el));

    const onScroll = () => setShowBackTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);

    // Mouse drag-to-scroll for the horizontal mobile card rows — same
    // enableDragScroll() as main.js, for desktop/DevTools testing parity
    // with native touch.
    const cleanups = [];
    document.querySelectorAll(DRAG_SCROLL_SELECTOR).forEach((row) => {
      // Only the 'dragging' class (which disables clicks on child links via
      // CSS) once the pointer has actually moved past a small threshold —
      // adding it immediately on mousedown swallowed plain clicks on cards/
      // links inside the row, since mouseup often doesn't clear it in time
      // before the browser resolves the click's target.
      let isDown = false, dragging = false, startX = 0, startScroll = 0;
      const DRAG_THRESHOLD = 6;
      const onDown = (e) => { isDown = true; dragging = false; startX = e.pageX; startScroll = row.scrollLeft; };
      const onUp = () => { isDown = false; if (dragging) { dragging = false; row.classList.remove('dragging'); } };
      const onMove = (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (!dragging && Math.abs(dx) > DRAG_THRESHOLD) { dragging = true; row.classList.add('dragging'); }
        if (dragging) row.scrollLeft = startScroll - dx;
      };
      row.addEventListener('mousedown', onDown);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('mousemove', onMove);
      cleanups.push(() => {
        row.removeEventListener('mousedown', onDown);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('mousemove', onMove);
      });
    });

    // Auto-advance (same initAutoScrollRow() as main.js): only kicks in once
    // the row actually overflows (i.e. the mobile horizontal-scroll layout),
    // advances by one card width, loops back to the start at the end, and
    // pauses for a while after the visitor touches/scrolls it themselves.
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      AUTO_SCROLL_GROUPS.forEach(({ selector, interval }) => {
        document.querySelectorAll(selector).forEach((row) => {
          let timer = null;
          let paused = false;
          let resumeTimer = null;

          function step() {
            if (paused) return;
            if (row.scrollWidth <= row.clientWidth + 4) return; // desktop grid, nothing to scroll
            const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
            if (atEnd) {
              row.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
              const card = row.children[0];
              const advance = card ? card.getBoundingClientRect().width + 16 : row.clientWidth * 0.8;
              row.scrollBy({ left: advance, behavior: 'smooth' });
            }
          }
          function restart() {
            clearInterval(timer);
            timer = setInterval(step, interval);
          }
          function pauseAwhile() {
            paused = true;
            clearInterval(timer);
            clearTimeout(resumeTimer);
            resumeTimer = setTimeout(() => { paused = false; restart(); }, interval * 1.6);
          }

          row.addEventListener('pointerdown', pauseAwhile, { passive: true });
          row.addEventListener('wheel', pauseAwhile, { passive: true });

          const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => (e.isIntersecting ? restart() : clearInterval(timer))),
            { threshold: 0.3 }
          );
          io.observe(row);

          cleanups.push(() => {
            clearInterval(timer);
            clearTimeout(resumeTimer);
            io.disconnect();
            row.removeEventListener('pointerdown', pauseAwhile);
            row.removeEventListener('wheel', pauseAwhile);
          });
        });
      });
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cleanups.forEach((fn) => fn());
    };
  });

  return (
    <>
      <AnnounceBar />
      <Header />
      <main>{children}</main>
      <Footer />

      <button
        className="back-top" aria-label="Back to top"
        style={{ display: showBackTop ? 'flex' : 'none' }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp className="ico-svg" />
      </button>
      <a className="wa-float" href="https://wa.me/918882878046" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <WhatsAppIcon />
      </a>
      <QuickViewModal />
    </>
  );
}
