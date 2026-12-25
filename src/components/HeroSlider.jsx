import { useEffect, useRef, useState } from 'react';

const SLIDES = [
  { src: '/images/products/Screenshot_2026-12-20-18-19-16-86_99c04817c0de5652397fc8b56c3b3817.jpg.jpeg', alt: 'Small Pouches, Big Options — shop our pouch sizes' },
  { src: '/images/products/Screenshot_2026-12-20-18-20-06-90_99c04817c0de5652397fc8b56c3b3817.jpg.jpeg', alt: 'Keychains and trendy new designs' },
  { src: '/images/products/Screenshot_2026-12-20-18-20-40-27_99c04817c0de5652397fc8b56c3b3817.jpg.jpeg', alt: 'Bulk pricing for business owners and resellers' },
  { src: '/images/products/Screenshot_2026-12-20-18-21-17-70_99c04817c0de5652397fc8b56c3b3817.jpg.jpeg', alt: 'Everything you need, all in one place' },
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
