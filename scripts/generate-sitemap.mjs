// Generates public/sitemap.xml from real, live data — the product catalog
// is dynamic (from the database), so a hand-written sitemap would go stale
// the moment a product is added or removed. Run this before each deploy:
//   node scripts/generate-sitemap.mjs
// It's a separate script rather than part of `npm run build` so a normal
// build never fails just because the API happened to be unreachable.
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function readEnv(file) {
  const path = resolve(root, file);
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

const env = { ...readEnv('.env'), ...readEnv('.env.production'), ...process.env };
const SITE_URL = (env.VITE_SITE_URL || 'https://oneaboveall.in').replace(/\/$/, '');
const API_URL = (env.VITE_API_URL || 'http://localhost/oaa-backend/public/api').replace(/\/$/, '');

const STATIC_PAGES = [
  ['/', '1.0', 'weekly'],
  ['/shop', '0.9', 'daily'],
  ['/customize', '0.7', 'monthly'],
  ['/about', '0.5', 'monthly'],
  ['/reviews', '0.6', 'weekly'],
  ['/contact', '0.5', 'monthly'],
  ['/return-policy', '0.3', 'yearly'],
];

function urlEntry(path, priority, changefreq) {
  return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

async function main() {
  const entries = STATIC_PAGES.map(([p, pr, cf]) => urlEntry(p, pr, cf));

  try {
    const res = await fetch(`${API_URL}/products`);
    const data = await res.json();
    for (const p of data.products || []) {
      if (!p.is_hidden) entries.push(urlEntry(`/product/${p.id}`, '0.8', 'weekly'));
    }
    console.log(`Included ${data.products?.length || 0} products.`);
  } catch (e) {
    console.error('Could not fetch products from the API — sitemap will only have static pages.', e.message);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  writeFileSync(resolve(root, 'public/sitemap.xml'), xml);
  console.log(`Wrote public/sitemap.xml with ${entries.length} URLs.`);
}

main();
