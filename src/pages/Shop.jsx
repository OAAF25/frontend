import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import ProductCard from '../components/ProductCard';
import WhatsAppIcon from '../components/WhatsAppIcon';
import CustomSelect from '../components/CustomSelect';

const CATEGORY_FILTERS = [
  ['all', 'All Pouches'],
  ['keychain', 'Keychain'],
  ['leather', 'Leather'],
  ['large', 'Large'],
];

const SIZE_FILTERS = [
  ['all', 'All Sizes'],
  ['7 x 5 cm', '7 x 5 cm'],
  ['7 x 6 cm', '7 x 6 cm'],
  ['9 x 7 cm', '9 x 7 cm'],
  ['12 x 7 cm', '12 x 7 cm'],
  ['17 x 6 cm', '17 x 6 cm'],
];

const SWATCHES = [
  ['pink', '#D08A96'], ['blue', '#2F6E93'], ['purple', '#6A3FA0'],
  ['gold', '#C7A253'], ['mauve', '#A9707B'], ['navy', '#32465A'],
];

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState('all');
  const [size, setSize] = useState('all');
  const [color, setColor] = useState(null);
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    api.get('/products').then((r) => setProducts(r.data.products));
  }, []);

  const filtered = useMemo(() => {
    let list = products;
    if (category !== 'all') list = list.filter((p) => p.category_slug === category);
    if (size !== 'all') {
      list = list.filter((p) => {
        const sizes = Array.isArray(p.sizes) ? p.sizes : JSON.parse(p.sizes || '[]');
        return sizes.includes(size) || p.size === size;
      });
    }
    if (color) list = list.filter((p) => p.color === color);
    list = [...list];
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, size, color, sort]);

  return (
    <Layout>
      <PageHeader crumb="Shop" eyebrow="The full collection" title="Shop All Pouches">
        <p>Handmade keychain pouches, leather envelope pouches and roomy large pouches — filter by type or colour, then add your favourites to the cart.</p>
      </PageHeader>

      <section className="section-pad-sm">
        <div className="container">
          <div className="toolbar reveal">
            <div className="filter-group">
              {CATEGORY_FILTERS.map(([slug, label]) => (
                <button
                  key={slug}
                  className={`filter-btn${category === slug ? ' active' : ''}`}
                  onClick={() => setCategory(slug)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="toolbar-row2">
              <div className="swatch-group" aria-label="Filter by colour">
                {SWATCHES.map(([key, hex]) => (
                  <span
                    key={key}
                    className={`swatch${color === key ? ' active' : ''}`}
                    style={{ background: hex }}
                    title={key}
                    onClick={() => setColor(color === key ? null : key)}
                  ></span>
                ))}
              </div>
              <CustomSelect
                className="sort-select" ariaLabel="Filter by size" value={size} onChange={setSize}
                options={SIZE_FILTERS}
              />
              <CustomSelect
                className="sort-select" ariaLabel="Sort products" value={sort} onChange={setSort}
                options={[
                  ['featured', 'Sort: Featured'],
                  ['price-asc', 'Price: Low to High'],
                  ['price-desc', 'Price: High to Low'],
                  ['rating', 'Highest Rated'],
                ]}
              />
            </div>
          </div>

          <div className="product-grid stagger" data-grid="shop">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
            {!filtered.length && <p>No products match these filters.</p>}
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream-soft">
        <div className="container two-col">
          <div className="reveal">
            <span className="eyebrow">Buying for a business?</span>
            <h2 className="h-sub">Need these in bulk for your brand?</h2>
            <p style={{ marginTop: 12, color: 'var(--ink-soft)' }}>Jewellery sellers, gifting businesses and event planners — get volume pricing starting at ₹12/pc with our live calculator.</p>
            <Link to="/customize" className="btn btn-primary" style={{ marginTop: 20 }}>Open Bulk Calculator <i className="fa-solid fa-arrow-right"></i></Link>
          </div>
          <div className="reveal" style={{ '--i': 1 }}>
            <span className="eyebrow">Can't decide?</span>
            <h2 className="h-sub">Ask us on WhatsApp</h2>
            <p style={{ marginTop: 12, color: 'var(--ink-soft)' }}>Send us a photo of what you're looking for and we'll help you pick the perfect colour and size.</p>
            <a href="https://wa.me/918882878046" target="_blank" rel="noopener" className="btn btn-wa" style={{ marginTop: 20 }}><WhatsAppIcon /> Chat With Us</a>
          </div>
        </div>
      </section>
    </Layout>
  );
}
