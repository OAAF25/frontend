import { useEffect, useRef, useState } from 'react';

const SLIDES = [
  { src: '/images/products/WhatsApp Image 2026-10-08 at 11.01.27 PM (1).jpeg', alt: 'Three handmade keychain pouches in purple, blue and gold' },
  { src: '/images/products/WhatsApp Image 2026-10-08 at 11.01.30 PM (1).jpeg', alt: 'Dusk rose leather pouch, premium product shot' },
  { src: '/images/products/WhatsApp Image 2026-10-08 at 11.01.28 PM (1).jpeg', alt: 'Large storage envelope pouch' },
  { src: '/images/products/WhatsApp Image 2026-10-08 at 11.01.31 PM (1).jpeg', alt: 'Custom pouches arranged in a circle' },
];

/** Same auto-rotating `.hero-slider` as main.js — 3200ms interval, pauses on hover, dots to jump to a slide. */
export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  function restart() {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 3200);
  }

  useEffect(() => {
    restart();
    return () => clearInterval(timerRef.current);
  }, []);

  function goTo(i) {
    setIndex(i);
    restart();
  }

  return (
    <div className="hero-stage">
      <div
        className="frame hero-slider"
        onMouseEnter={() => clearInterval(timerRef.current)}
        onMouseLeave={restart}
      >
        <div className="hero-slider-inner">
          {SLIDES.map((s, i) => (
            <div className={`hero-slide${i === index ? ' active' : ''}`} key={s.src}>
              <img src={s.src} alt={s.alt} />
            </div>
          ))}
          <div className="hero-slider-dots">
            {SLIDES.map((s, i) => (
              <button
                key={s.src}
                className={i === index ? 'active' : ''}
                aria-label={`Show image ${i + 1}`}
                onClick={() => goTo(i)}
              ></button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
