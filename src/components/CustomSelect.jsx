import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Drop-in replacement for a native `<select>` — browsers won't let CSS
 * restyle the native dropdown panel (it renders as an OS overlay and can
 * spill outside any container), so the demo's main.js replaces every
 * `<select>` on the page with this `.cs-wrap`/`.cs-trigger`/`.cs-panel`
 * markup instead. Same API shape as a native select: `value` + `onChange`,
 * `options` as [[value, label], ...].
 */
export default function CustomSelect({ value, onChange, options, ariaLabel, block = true, className = '' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    function onDocClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    function onEsc(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, []);

  const current = options.find(([v]) => v === value) || options[0];

  return (
    <div className={`cs-wrap${block ? ' cs-block' : ''}${open ? ' open' : ''}`} ref={wrapRef}>
      <button type="button" className={`cs-trigger ${className}`} aria-label={ariaLabel} onClick={() => setOpen((o) => !o)}>
        <span className="cs-trigger-label">{current ? current[1] : ''}</span>
        <ChevronDown className="ico-svg" />
      </button>
      <div className="cs-panel" role="listbox">
        {options.map(([v, label]) => (
          <button
            type="button" key={v} role="option"
            className={`cs-option${v === value ? ' selected' : ''}`}
            onClick={() => { onChange(v); setOpen(false); }}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
