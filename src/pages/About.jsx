import { Link } from 'react-router-dom';
import { Sprout, Compass, Heart, GitCommitHorizontal, Star, HeartHandshake, Sparkles, UserCheck, MessagesSquare, Tags } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import AnimatedCounter from '../components/AnimatedCounter';
import useSEO from '../hooks/useSEO';

const TIMELINE = [
  ['The Beginning', 'An idea, and a needle & thread', 'OAA began as a small idea — creating useful, stylish everyday products that people would actually want to carry and gift.'],
  ['First Collection', 'Mini pouches, made by hand', 'The first creation: handmade mini pouches in silk brocade and PU leather, designed for coins, jewellery and everyday essentials.'],
  ['Making It Accessible', 'Prices brought down for everyone', "Prices were previously higher — they've since been reduced so that both individual buyers and small businesses can order comfortably, with separate bulk and retail pricing."],
  ['Serving Other Businesses', 'A packaging partner for jewellery sellers', 'OAA pouches became a favourite premium packaging option for jewellery business owners, with pricing built for both retail and bulk buyers.'],
  ["What's Next", 'Bags, fashion, and beyond', 'Mini bags and other lifestyle products are next, with clothing and fashion on the roadmap as the brand continues to grow around its core audience of women.'],
];

const VALUES = [
  [Sparkles, 'Handmade With Care', 'Every single pouch is made, checked and packed by hand — never a factory line.'],
  [UserCheck, 'Self-Managed, Authentic', 'From sourcing to shipping, one person stands behind every order — nothing outsourced.'],
  [MessagesSquare, 'Customer-First', 'Real conversations over DM, honest answers, and customization built around what you actually need.'],
  [Tags, 'Affordable Premium', 'Premium materials and finish, priced to stay accessible — not just for a few.'],
];

const COUNTERS = [
  [5000, '+', 'Pouches Crafted'],
  [500, '+', 'Happy Customers'],
  [1, '', 'Woman-Run Brand'],
  [100, '%', 'Handmade'],
];

export default function About() {
  useSEO({
    title: 'About Us',
    description: 'ONE ABOVE ALL is a woman-run, handmade pouch brand — learn our story, from a small idea to a growing lifestyle brand trusted by thousands of customers.',
    path: '/about',
  });
  return (
    <Layout>
      <PageHeader crumb="About" eyebrow="Nothing to everything" title="The Story Behind One Above All">
        <p>A small business, built by one person, one pouch at a time.</p>
      </PageHeader>

      {/* INTRO */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="intro-block reveal" style={{ position: 'relative' }}>
            <span className="eyebrow-badge lav" style={{ margin: '0 auto' }}><Sprout className="ico-svg" /> Who we are</span>
            <h2 className="nowrap-heading" style={{ marginTop: 16 }}>A growing lifestyle brand, built from scratch</h2>
            <p className="intro-lede">ONE ABOVE ALL (OAA) is a small business and a growing lifestyle brand, started with the idea of creating useful, stylish and affordable everyday products — especially ones that can be customized and used for gifting, organization and daily essentials.</p>
            <div className="intro-grid">
              <div className="intro-card">
                <div className="ico"><Compass className="ico-svg" /></div>
                <h3>Where we are now</h3>
                <p>The focus is on mini pouches, customized pouches and everyday utility products, while gradually expanding into other lifestyle and fashion-related products — with mini bags and clothing already on the horizon.</p>
              </div>
              <div className="intro-card">
                <div className="ico"><Heart className="ico-svg" /></div>
                <h3>How it's run</h3>
                <p>Product sourcing, customization, packaging, listings, customer handling, marketing and order preparation — all managed by one person, with the goal of becoming a strong, recognizable premium lifestyle brand.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="section-pad bg-cream-soft">
        <div className="container" style={{ maxWidth: 760 }}>
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge gold"><GitCommitHorizontal className="ico-svg" /> Our journey</span>
            <h2 className="nowrap-heading">From nothing to everything</h2>
          </div>
          <div className="timeline reveal">
            {TIMELINE.map(([yr, title, text]) => (
              <div className="timeline-item" key={yr}>
                <span className="yr">{yr}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge sky"><Star className="ico-svg" /> What we stand for</span>
            <h2 className="nowrap-heading">Our values</h2>
          </div>
          <div className="value-grid">
            {VALUES.map(([Icon, title, text], i) => (
              <div className="value-card reveal" style={{ '--i': i }} key={title}>
                <div className="ico"><Icon className="ico-svg" /></div>
                <div><h3>{title}</h3><p>{text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTERS */}
      <section className="section-pad bg-plum">
        <div className="container">
          <div className="counter-strip">
            {COUNTERS.map(([num, suffix, label], i) => (
              <div className="counter-box reveal" style={{ '--i': i }} key={label}>
                <AnimatedCounter count={num} suffix={suffix} /><span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING */}
      <section className="section-pad text-center">
        <div className="container reveal">
          <span className="eyebrow-badge peach" style={{ justifyContent: 'center' }}><HeartHandshake className="ico-svg" /> Join the journey</span>
          <h2 className="nowrap-heading" style={{ marginTop: 14 }}>Be part of OAA's story from the start</h2>
          <p style={{ maxWidth: 520, margin: '16px auto 0', color: 'var(--ink-soft)' }}>Every order helps a small, independent brand grow a little more. Thank you for being here.</p>
          <div className="hero-actions" style={{ justifyContent: 'center', marginTop: 30 }}>
            <Link to="/shop" className="btn btn-primary">Shop The Collection</Link>
            <Link to="/contact" className="btn btn-outline">Get In Touch</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
