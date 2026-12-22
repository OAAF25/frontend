import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import api from '../api/client';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import ProductCard from '../components/ProductCard';
import WhatsAppIcon from '../components/WhatsAppIcon';
import CustomSelect from '../components/CustomSelect';
import BottomSheet from '../components/BottomSheet';
import useSEO from '../hooks/useSEO';

const PER_PAGE = 12;

const SWATCHES = [
  ['pink', '#D08A96'], ['blue', '#2F6E93'], ['purple', '#6A3FA0'],
  ['gold', '#C7A253'], ['mauve', '#A9707B'], ['navy', '#32465A'],
];

export default function Shop() {
  useSEO({
    title: 'Shop Handmade Pouches',
    description: 'Browse our full range of handmade mini pouches, leather pouches and keychain pouches — multiple colours, sizes and bulk pricing for businesses.',
    path: '/shop',
  });
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [size, setSize] = useState('all');
  const [color, setColor] = useState(null);
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    api.get('/products').then((r) => setProducts(r.data.products));
    api.get('/content/categories').then((r) => setCategories(r.data.categories));
  }, []);

  const categoryOptions = [
    ['all', 'All Pouches'],
    ...categories.map((c) => [c.slug, c.title]),
  ];

  const sizeOptions = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      const sizes = Array.isArray(p.sizes) ? p.sizes : JSON.parse(p.sizes || '[]');
      sizes.forEach((s) => set.add(s));
      if (p.size) set.add(p.size);
    });
    return [['all', 'All Sizes'], ...[...set].map((s) => [s, s])];
  }, [products]);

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

  useEffect(() => { setPage(1); }, [category, size, color, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const activeFilterCount = (size !== 'all' ? 1 : 0) + (color ? 1 : 0) + (sort !== 'featured' ? 1 : 0);

  function clearSecondaryFilters() {
    setSize('all');
    setColor(null);
    setSort('featured');
  }

  return (
    <Layout>
      <PageHeader crumb="Shop" eyebrow="The full collection" title="Shop All Pouches">
        <p>Handmade keychain pouches, leather envelope pouches and roomy large pouches — filter by type or colour, then add your favourites to the cart.</p>
      </PageHeader>

      <section className="section-pad-sm">
        <div className="container">
          <div className="toolbar reveal">
            <div className="toolbar-row2">
              <CustomSelect
                className="sort-select" ariaLabel="Filter by category" value={category} onChange={setCategory}
                options={categoryOptions}
              />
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
                options={sizeOptions}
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

          <div className="shop-mobile-filterbar">
            <div className="shop-chip-row">
              {categoryOptions.map(([slug, label]) => (
                <button
                  key={slug}
                  type="button"
                  className={`filter-btn${category === slug ? ' active' : ''}`}
                  onClick={() => setCategory(slug)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="shop-filter-trigger" onClick={() => setMobileFiltersOpen(true)}>
              <SlidersHorizontal className="ico-svg" /> Filters
              {activeFilterCount > 0 && <span className="shop-filter-count">{activeFilterCount}</span>}
            </button>
          </div>

          <BottomSheet open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filters">
            <div className="bottom-sheet-scroll">
              <span className="filter-sheet-label">Size</span>
              <CustomSelect ariaLabel="Filter by size" value={size} onChange={setSize} options={sizeOptions} />

              <span className="filter-sheet-label">Colour</span>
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

              <span className="filter-sheet-label">Sort by</span>
              <CustomSelect
                ariaLabel="Sort products" value={sort} onChange={setSort}
                options={[
                  ['featured', 'Sort: Featured'],
                  ['price-asc', 'Price: Low to High'],
                  ['price-desc', 'Price: High to Low'],
                  ['rating', 'Highest Rated'],
                ]}
              />
            </div>
            <div className="bottom-sheet-footer" style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-outline btn-sm" style={{ width: 'auto', flex: '0 0 auto' }} onClick={clearSecondaryFilters}>Clear</button>
              <button type="button" className="btn btn-primary btn-sm" style={{ width: 'auto', flex: 1 }} onClick={() => setMobileFiltersOpen(false)}>
                Show {filtered.length} Result{filtered.length === 1 ? '' : 's'}
              </button>
            </div>
          </BottomSheet>

          <div className="product-grid stagger" data-grid="shop">
            {paged.map((p) => <ProductCard key={p.id} product={p} />)}
            {!filtered.length && <p>No products match these filters.</p>}
          </div>

          {totalPages > 1 && (
            <div className="shop-pagination">
              <button type="button" className="pagination-btn" disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <ChevronLeft className="ico-svg" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button key={n} type="button" className={`pagination-btn${n === page ? ' active' : ''}`} onClick={() => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                  {n}
                </button>
              ))}
              <button type="button" className="pagination-btn" disabled={page >= totalPages} onClick={() => { setPage(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <ChevronRight className="ico-svg" />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="section-pad bg-cream-soft">
        <div className="container two-col">
          <div className="reveal">
            <span className="eyebrow">Buying for a business?</span>
            <h2 className="h-sub">Need these in bulk for your brand?</h2>
            <p style={{ marginTop: 12, color: 'var(--ink-soft)' }}>Jewellery sellers, gifting businesses and event planners — get volume pricing starting at ₹15/pc with our live calculator.</p>
            <Link to="/customize" className="btn btn-primary" style={{ marginTop: 20 }}>Open Bulk Calculator <ArrowRight className="ico-svg" /></Link>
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
