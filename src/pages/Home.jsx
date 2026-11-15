import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Layout from '../components/Layout';
import ProductCard from '../components/ProductCard';
import WhatsAppIcon from '../components/WhatsAppIcon';
import AnimatedCounter from '../components/AnimatedCounter';
import HeroSlider from '../components/HeroSlider';
import TestimonialsCarousel from '../components/TestimonialsCarousel';
import useSEO from '../hooks/useSEO';

export default function Home() {
  useSEO({
    title: 'Handmade Mini Pouches & Leather Pouches',
    description: 'Shop handmade mini pouches, leather pouches and keychain pouches — premium packaging for everyday essentials and bulk business orders, crafted by hand in India. Ships Pan-India.',
    path: '/',
  });
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [reels, setReels] = useState([]);

  useEffect(() => {
    api.get('/content/categories').then((r) => setCategories(r.data.categories));
    api.get('/featured').then((r) => setFeatured(r.data.featured));
    api.get('/content/gallery').then((r) => setGallery(r.data.gallery));
    api.get('/content/testimonials').then((r) => setTestimonials(r.data.testimonials));
    api.get('/content/instagram_reels').then((r) => setReels(r.data.instagram_reels));
    api.get('/products').then((r) => setNewArrivals(r.data.products.filter((p) => p.badge_tag === 'New').slice(0, 4)));
  }, []);

  return (
    <Layout>
      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy reveal">
            <span className="eyebrow-badge"><i className="fa-solid fa-hand-holding-heart"></i> Welcome to One Above All</span>
            <h1>Small pouches.<br /><em>Big character.</em></h1>
            <p>ONE ABOVE ALL crafts mini keychain pouches and premium leather pouches for your coins, jewellery, earbuds and everyday little things — designed, packed and shipped with care by one woman, one stitch at a time.</p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary">Shop Mini Pouches <i className="fa-solid fa-arrow-right"></i></Link>
              <Link to="/customize" className="btn btn-outline">Get Bulk Pricing</Link>
            </div>
            <div className="hero-stats">
              <div className="stat"><AnimatedCounter count={500} suffix="+" /><span>Pouches Shipped</span></div>
              <div className="stat"><AnimatedCounter count={100} suffix="%" /><span>Handmade &amp; Packed Solo</span></div>
              <div className="stat"><AnimatedCounter count={4.8} suffix="★" /><span>Average Rating</span></div>
            </div>
          </div>
          <div className="hero-visual reveal-scale">
            <HeroSlider />
            <div className="hero-badge-stack">
              <div className="hero-chip">
                <i className="fa-solid fa-palette"></i>
                <div><strong>7+ Colours</strong><span>Pick your favourite</span></div>
              </div>
              <div className="hero-chip">
                <i className="fa-solid fa-droplet"></i>
                <div><strong>Waterproof</strong><span>Wipes clean in seconds</span></div>
              </div>
              <div className="hero-chip">
                <i className="fa-solid fa-heart"></i>
                <div><strong>300+ Customers</strong><span>Loved across India</span></div>
              </div>
            </div>
            <span className="sticker gold" style={{ top: '-30px', right: '30px', fontSize: '1.3rem', transform: 'rotate(-8deg)' }}>handmade ✦</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head center reveal" style={{ maxWidth: 720, position: 'relative' }}>
            <span className="sticker gold" style={{ top: '-18px', right: '4%', fontSize: '1.2rem', transform: 'rotate(7deg)' }}>just for you ✦</span>
            <span className="eyebrow lav">Shop by category</span>
            <h2 className="nowrap-heading">Find your perfect little pouch</h2>
            <p>From dainty keychain pouches to roomier leather clutches — every piece is cut, sewn and finished in-house.</p>
          </div>
          <div className="chip-row reveal">
            {categories.map((c) => (
              <Link className="category-card" key={c.id} to={c.link?.startsWith('customize') ? '/customize' : '/shop'}>
                <img src={c.image_url} alt={c.title} />
                <div className="label"><strong>{c.title}</strong><span>{c.subtitle}</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="section-pad new-arrivals-band">
        <div className="container">
          <div className="section-head reveal" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', maxWidth: '100%', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ position: 'relative' }}>
              <h2 className="mt-0">New Arrivals</h2>
              <p>The latest additions to the collection — grab them before they become a bestseller.</p>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">View All Pouches</Link>
          </div>
          <div className="product-grid stagger" data-grid="new-arrivals">
            {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head reveal" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', maxWidth: '100%', flexWrap: 'wrap', gap: 20 }}>
            <div>
              <span className="eyebrow">Loved by you</span>
              <h2 className="mt-0">Our most-gifted pouches</h2>
            </div>
            <Link to="/shop" className="btn btn-outline btn-sm">View All Pouches</Link>
          </div>
          <div className="product-grid stagger" data-grid="featured">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* INSTAGRAM REELS */}
      {reels.length > 0 && (
        <section className="insta-reels-section">
          <div className="insta-reels-row">
            {reels.map((r) => (
              <div className="insta-reel-item" key={r.id}>
                <iframe
                  src={`https://www.instagram.com/reel/${r.reel_id}/embed/`}
                  loading="lazy" allow="encrypted-media" scrolling="no" frameBorder="0" title={r.caption || r.reel_id}
                ></iframe>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FEATURES */}
      <section className="section-pad" style={{ paddingBottom: 36 }}>
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow mint">Why One Above All</span>
            <h2>Made with care, built to last</h2>
          </div>
          <div className="feature-strip">
            {[
              ['fa-hand-sparkles', 'Handmade With Care', 'Every pouch is cut, stitched and packed by hand in small batches — not mass-produced.'],
              ['fa-droplet', 'Waterproof & Wipeable', 'Premium PU leather and brocade fabric that cleans up with a simple wipe — no stains, no fuss.'],
              ['fa-gift', 'Perfect for Gifting', 'Beautiful out of the box — loved for weddings, Diwali hampers and jewellery packaging.'],
              ['fa-paintbrush', 'Fully Customizable', 'Pick your colours, add a monogram, or request a fully custom design — just DM your idea.'],
            ].map(([icon, title, text], i) => (
              <div className="feature-box reveal" style={{ '--i': i }} key={title}>
                <div className="ico"><i className={`fa-solid ${icon}`}></i></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR JOURNEY + CUSTOMIZATION */}
      <section className="section-pad journey-section" style={{ paddingTop: 36 }}>
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: 680 }}>
            <span className="eyebrow-badge gold"><i className="fa-solid fa-seedling"></i> Our journey</span>
            <h2 className="nowrap-heading">Growing, one pouch at a time</h2>
            <p>From a small idea to a brand customers keep coming back to — here's where we stand today.</p>
          </div>

          <div className="journey-stats">
            <div className="journey-stat reveal" style={{ '--i': 0 }}>
              <div className="ico"><i className="fa-solid fa-bag-shopping"></i></div>
              <AnimatedCounter count={5000} suffix="+" />
              <span>Pouches Crafted</span>
            </div>
            <div className="journey-stat reveal" style={{ '--i': 1 }}>
              <div className="ico"><i className="fa-solid fa-heart"></i></div>
              <AnimatedCounter count={500} suffix="+" />
              <span>Happy Customers</span>
            </div>
            <div className="journey-stat reveal" style={{ '--i': 2 }}>
              <div className="ico"><i className="fa-solid fa-palette"></i></div>
              <AnimatedCounter count={10} suffix="+" />
              <span>Colour Options</span>
            </div>
          </div>

          <div className="journey-customize reveal-scale">
            <div className="journey-customize-media journey-media-grid">
              <img src="/images/products/WhatsApp Image 2026-10-08 at 11.01.27 PM.jpeg" alt="Floral keychain pouches in five colours" className="span-2" />
              <img src="/images/products/WhatsApp Image 2026-10-08 at 11.01.31 PM.jpeg" alt="Champagne gold leather pouches" />
              <img src="/images/products/WhatsApp Image 2026-10-08 at 11.01.30 PM (1).jpeg" alt="Dusk rose leather pouch texture" />
            </div>
            <div className="journey-customize-copy">
              <span className="sticker plum" style={{ top: '-16px', left: '4%', fontSize: '1.15rem', transform: 'rotate(-6deg)' }}>your favourite ✦</span>
              <span className="eyebrow peach">Make it yours</span>
              <h3>Your Favourite Customisation</h3>
              <p>Discover our mini pouches in a variety of beautiful colours, unique patterns and different textures — thoughtfully designed for your everyday essentials. Choose your preferred colours, patterns, textures and sizes to create a pouch that matches your personal style.</p>
              <ul className="check-list">
                <li><i className="fa-solid fa-circle-check"></i> Multiple colours, patterns &amp; textures</li>
                <li><i className="fa-solid fa-circle-check"></i> Sizes from 7 x 5 cm up to 17 x 6 cm</li>
                <li><i className="fa-solid fa-circle-check"></i> Designed for your everyday essentials</li>
              </ul>
              <Link to="/customize" className="btn btn-primary">Start Customizing <i className="fa-solid fa-arrow-right"></i></Link>
            </div>
          </div>
        </div>
      </section>

      {/* PROOF GALLERY */}
      <section className="section-pad bg-cream-soft">
        <div className="container">
          <div className="section-head center proof-head reveal" style={{ maxWidth: 720, position: 'relative' }}>
            <span className="sticker gold" style={{ top: '-14px', right: '10%', fontSize: '1.15rem', transform: 'rotate(-8deg)' }}>real customers ✦</span>
            <span className="eyebrow-badge sky"><i className="fa-solid fa-camera"></i> See them in action</span>
            <h2 className="nowrap-heading">One pouch, endless little uses</h2>
            <p>Jewellery, coins, earbuds, pins, medicines or cash — our customers use their OAA pouch for everything.</p>
          </div>
          <div className="proof-gallery">
            {gallery.map((g, i) => (
              <div className="proof-card reveal" style={{ '--i': i }} key={g.id}>
                <img src={g.image_url} alt={g.title} />
                <div className="cap"><strong>{g.title}</strong><span>{g.subtitle}</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* JEWELLERY BUSINESS */}
      <section className="section-pad" style={{ paddingBottom: 40 }}>
        <div className="container">
          <div className="reveal text-center" style={{ maxWidth: 640, margin: '0 auto', position: 'relative' }}>
            <span className="sticker plum" style={{ top: '-16px', left: '8%', fontSize: '1.15rem', transform: 'rotate(-7deg)' }}>with love ✦</span>
            <span className="eyebrow peach" style={{ justifyContent: 'center' }}>For business owners</span>
            <h2 style={{ marginTop: 14 }}>The premium packaging your jewellery brand deserves</h2>
            <p style={{ marginTop: 14, color: 'var(--ink-soft)' }}>A growing number of our pouches go straight into other small businesses' packaging — especially jewellery sellers who want their pieces to arrive feeling special.</p>
          </div>
          <ul className="check-list sticky-notes" style={{ maxWidth: 720, margin: '32px auto 0' }}>
            <li><span className="note-tape"></span>Separate retail &amp; bulk pricing, with bulk starting at ₹12/pc</li>
            <li><span className="note-tape"></span>Recently made more affordable so small businesses can order comfortably</li>
            <li><span className="note-tape"></span>Custom colours, branding tags and monograms on request</li>
            <li><span className="note-tape"></span>Fast WhatsApp ordering — no complicated checkout</li>
          </ul>
          <div className="text-center" style={{ marginTop: 28 }}>
            <Link to="/customize" className="btn btn-primary">Get Bulk Pricing <i className="fa-solid fa-arrow-right"></i></Link>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="section-divider">
          <span className="divider-badge"><i className="fa-solid fa-heart"></i></span>
        </div>
      </div>

      {/* TESTIMONIALS */}
      <section className="section-pad" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: 720 }}>
            <span className="eyebrow-badge lav"><i className="fa-solid fa-heart"></i> Customer love</span>
            <h2 className="nowrap-heading">What our customers are saying</h2>
          </div>
          <TestimonialsCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* RETURN & EXCHANGE POLICY */}
      <section className="section-pad-sm bg-cream-soft">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: 560 }}>
            <span className="eyebrow-badge mint"><i className="fa-solid fa-rotate-left"></i> Return &amp; exchange</span>
            <h2 className="nowrap-heading">7-Day Return &amp; Exchange</h2>
            <p>Damaged, defective or incorrect items can be returned or exchanged within 7 days of delivery.</p>
            <Link to="/return-policy" className="btn btn-outline" style={{ marginTop: 18 }}>Read Full Policy <i className="fa-solid fa-arrow-right"></i></Link>
          </div>
        </div>
      </section>

      {/* MEET THE MAKER */}
      <section className="section-pad bg-cream-soft maker-section">
        <div className="container maker-grid">
          <div className="maker-portrait reveal-scale">
            <div className="portrait-frame">
              <img src="/images/client/514058926_18007133165781477_6587015639208895996_n.webp" alt="Founder of ONE ABOVE ALL" />
            </div>
            <span className="sticker gold" style={{ bottom: '6px', right: '-14px', fontSize: '1.2rem', transform: 'rotate(6deg)' }}>handmade ✦</span>
          </div>
          <div className="reveal">
            <span className="eyebrow mint">The maker</span>
            <h2>One woman, every single stitch</h2>
            <p style={{ marginTop: 14, color: 'var(--ink-soft)' }}>ONE ABOVE ALL started as a small idea and is slowly growing into a lifestyle brand. From sourcing and customization to packaging, listings, customer chats and order prep — it's all handled by one person who genuinely loves what she makes.</p>
            <ul className="check-list">
              <li><i className="fa-solid fa-circle-check"></i> Started with mini pouches — more lifestyle products on the way</li>
              <li><i className="fa-solid fa-circle-check"></i> Prices recently lowered to stay accessible for everyone</li>
              <li><i className="fa-solid fa-circle-check"></i> Every order packed and checked personally before shipping</li>
            </ul>
            <Link to="/about" className="btn btn-primary" style={{ marginTop: 28 }}>Read Our Story <i className="fa-solid fa-arrow-right"></i></Link>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="section-pad closing-cta">
        <div className="container">
          <div className="closing-card reveal">
            <span className="sticker plum" style={{ top: '-18px', left: '10%', fontSize: '1.2rem', transform: 'rotate(-6deg)' }}>one stitch at a time ✦</span>
            <div className="closing-badge"><i className="fa-solid fa-heart"></i></div>
            <span className="eyebrow" style={{ justifyContent: 'center' }}>Ready when you are</span>
            <h2 className="closing-title">Your new favourite small thing is one DM away</h2>
            <p style={{ maxWidth: 480, margin: '16px auto 0', color: 'var(--ink-soft)' }}>Browse the collection, build an inquiry list, or jump straight to WhatsApp — ordering takes less than a minute.</p>
            <div className="hero-actions" style={{ justifyContent: 'center', marginTop: 34 }}>
              <Link to="/shop" className="btn btn-primary">Shop Now</Link>
              <a href="https://wa.me/918882878046" target="_blank" rel="noopener" className="btn btn-outline"><WhatsAppIcon /> Chat on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
