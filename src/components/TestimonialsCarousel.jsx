import { useEffect, useRef, useState } from 'react';

/** Same auto-advancing `.carousel` as main.js's generic carousel — 5500ms interval, slides via transform, pauses on hover. No dots/arrows in the real markup either. */
export default function TestimonialsCarousel({ testimonials }) {
  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);

  function restart() {
    clearInterval(timerRef.current);
    if (testimonials.length > 1) {
      timerRef.current = setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 5500);
    }
  }

  useEffect(() => {
    setIndex(0);
    restart();
    return () => clearInterval(timerRef.current);
  }, [testimonials.length]);

  return (
    <div className="carousel reveal" onMouseEnter={() => clearInterval(timerRef.current)} onMouseLeave={restart}>
      <div className="carousel-track">
        <div className="carousel-slides" style={{ transform: `translateX(-${index * 100}%)` }}>
          {testimonials.map((t) => (
            <div className="t-slide" key={t.id}>
              <div className="stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i key={i} className={`fa-${i < t.rating ? 'solid' : 'regular'} fa-star`}></i>
                ))}
              </div>
              <blockquote>"{t.review_text}"</blockquote>
              <div className="person">
                <div className="avatar">{t.initials}</div>
                <div><strong>{t.customer_name}</strong><span>{t.product_name}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
