import { useEffect } from 'react';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'https://oneaboveall.in';
const DEFAULT_IMAGE = `${SITE_URL}/images/logo/logo2-removebg.png`;

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel, href) {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * Sets this page's title, description, Open Graph / Twitter Card tags and
 * canonical URL — a React SPA ships one static <title> in index.html
 * otherwise, so every route looked identical to search engines and link
 * previews. No new dependency (react-helmet etc.) needed for this; a few
 * DOM writes on mount is all a client-rendered site like this can do
 * without moving to server-side rendering.
 */
export default function useSEO({ title, description, image, path, type = 'website', jsonLd, noindex = false } = {}) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ONE ABOVE ALL` : 'ONE ABOVE ALL — Handmade Mini Pouches & Leather Pouches';
    document.title = fullTitle;

    const desc = description || 'Handmade mini pouches, leather pouches and keychain pouches — premium packaging for everyday essentials and bulk business orders, crafted by hand in India.';
    const url = `${SITE_URL}${path || ''}`;
    const img = image || DEFAULT_IMAGE;

    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setLink('canonical', url);

    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:image', img);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:site_name', 'ONE ABOVE ALL');

    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', desc);
    setMeta('name', 'twitter:image', img);

    let script = document.getElementById('seo-jsonld');
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'seo-jsonld';
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [title, description, image, path, type, jsonLd, noindex]);
}
