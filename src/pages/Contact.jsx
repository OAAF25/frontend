import { useState } from 'react';
import { MessageCircle, Truck, CheckCircle2, HelpCircle, Plus } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import WhatsAppIcon from '../components/WhatsAppIcon';
import CustomSelect from '../components/CustomSelect';
import api from '../api/client';
import useSEO from '../hooks/useSEO';

const FAQS = [
  ['How long does shipping take?', 'Orders are usually shipped within 1–3 business days of confirmation and typically arrive within 3–6 business days anywhere in India.'],
  ["What's the minimum quantity for bulk pricing?", <>Bulk pricing starts at 50 pieces. Use our <a href="/customize" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>bulk calculator</a> to estimate pricing for any quantity.</>],
  ['How long does customization take?', 'Simple customizations (colour choice) ship within the standard timeline. Monograms, branded tags or custom packaging may need 3–5 extra days depending on order size.'],
  ['What payment methods do you accept?', 'We currently accept UPI and bank transfer, confirmed directly over WhatsApp once your order details are finalized.'],
  ['What is your return or exchange policy?', "Since each pouch is handmade to order, we accept exchanges only for genuine manufacturing defects — reach out within 2 days of delivery with photos and we'll sort it out."],
  ['Do you ship outside India?', "Not yet — we currently ship pan-India only, but international shipping is something we're hoping to offer as OAA grows. DM us and we'll let you know if it opens up."],
];

export default function Contact() {
  useSEO({
    title: 'Contact Us',
    description: 'Get in touch with ONE ABOVE ALL on WhatsApp, Instagram or our contact form — questions, custom orders and bulk pricing.',
    path: '/contact',
  });
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({ name: '', email: '', subject: 'General Enquiry', message: '' });
  const [showMsg, setShowMsg] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await api.post('/contact', form);
      setShowMsg(true);
      setTimeout(() => setShowMsg(false), 6000);
      setForm({ name: '', email: '', subject: 'General Enquiry', message: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Layout>
      <PageHeader crumb="Contact" eyebrow="We'd love to hear from you" title="Get In Touch">
        <p>Questions, custom ideas or bulk orders — WhatsApp is the fastest way to reach us.</p>
      </PageHeader>

      <section className="section-pad-sm">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge mint"><MessageCircle className="ico-svg" /> We'd love to hear from you</span>
            <h2 className="nowrap-heading">Reach Us However You Like</h2>
          </div>
          <div className="platform-grid">
            <div className="platform-card platform-whatsapp-logo reveal" style={{ '--i': 0 }}>
              <div className="ico brand-logo"><img src="/images/brands/whatsapp.svg" alt="WhatsApp logo" /></div>
              <h3>WhatsApp</h3>
              <p>Fastest response — usually within a few hours.</p>
              <a className="link" href="https://wa.me/918882878046" target="_blank" rel="noopener">+91 88828 78046</a>
            </div>
            <div className="platform-card platform-instagram-logo reveal" style={{ '--i': 1 }}>
              <div className="ico brand-logo"><img src="/images/brands/instagram.svg" alt="Instagram logo" /></div>
              <h3>Instagram</h3>
              <p>Follow along for new designs &amp; restocks.</p>
              <a className="link" href="https://instagram.com/oneaboveall.store" target="_blank" rel="noopener">@oneaboveall.store</a>
            </div>
            <div className="platform-card platform-shipping reveal" style={{ '--i': 2 }}>
              <div className="ico"><Truck className="ico-svg" /></div>
              <h3>Shipping</h3>
              <p>Based in India, shipping pouches pan-India.</p>
              <span className="link" style={{ color: 'var(--ink-faint)' }}>3–6 business days</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad-sm">
        <div className="container two-col">
          <div className="form-card reveal">
            <h2 style={{ fontSize: '1.4rem', marginBottom: 6 }}>Send Us a Message</h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem', marginBottom: 24 }}>Fill out the form and we'll reply as soon as we can.</p>
            <form onSubmit={submit}>
              <div className="form-field">
                <label>Name *</label>
                <input type="text" placeholder="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Email *</label>
                <input type="email" placeholder="you@email.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Subject</label>
                <CustomSelect
                  value={form.subject} onChange={(v) => setForm({ ...form, subject: v })}
                  options={['General Enquiry', 'Custom Order', 'Bulk / Business Order', 'Order Status', 'Something Else'].map((s) => [s, s])}
                />
              </div>
              <div className="form-field">
                <label>Message *</label>
                <textarea placeholder="How can we help?" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}></textarea>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={sending}>{sending ? 'Sending…' : 'Send Message'}</button>
              {error && <p style={{ color: 'var(--rose-dark)', fontSize: '0.84rem', marginTop: 10 }}>{error}</p>}
              <div className={`form-msg${showMsg ? ' show' : ''}`}><CheckCircle2 className="ico-svg" /> Thank you! Your message has been sent.</div>
            </form>
          </div>

          <div className="reveal wa-cta-panel" style={{ '--i': 1 }}>
            <span className="sticker gold" style={{ top: '-14px', right: '6%', fontSize: '1.1rem', transform: 'rotate(-6deg)' }}>fastest reply ✦</span>
            <span className="eyebrow-badge sky"><i className="fa-brands fa-whatsapp"></i> Prefer a quick chat?</span>
            <h2 className="h-sub">Message us directly on WhatsApp</h2>
            <p style={{ marginTop: 12, color: 'var(--ink-soft)' }}>For custom orders and bulk pricing especially, WhatsApp is the quickest way to share references, confirm colours and get a final quote.</p>
            <a href="https://wa.me/918882878046" target="_blank" rel="noopener" className="btn btn-wa" style={{ marginTop: 20 }}><WhatsAppIcon /> Chat Now</a>

            <ul className="check-list" style={{ marginTop: 28, marginBottom: 28 }}>
              <li><CheckCircle2 className="ico-svg" /> Share reference images or colour swatches instantly</li>
              <li><CheckCircle2 className="ico-svg" /> Get a final quote confirmed in minutes, not days</li>
              <li><CheckCircle2 className="ico-svg" /> Track your order status directly in the chat</li>
            </ul>

            <div className="split-media reveal-scale">
              <div className="img-main" style={{ aspectRatio: '4/3' }}>
                <img src="/images/products/WhatsApp Image 2026-10-08 at 11.01.29 PM.jpeg" alt="OAA pouch holding jewellery and everyday essentials" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-cream-soft" id="faq">
        <div className="container" style={{ maxWidth: 800 }}>
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge peach"><HelpCircle className="ico-svg" /> Common questions</span>
            <h2 className="nowrap-heading">Frequently Asked Questions</h2>
          </div>
          <div className="accordion reveal">
            {FAQS.map(([q, a], i) => (
              <div className={`acc-item${openFaq === i ? ' open' : ''}`} key={q}>
                <button className="acc-head" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                  <span>{q}</span><Plus className="ico-svg" />
                </button>
                <div className="acc-body" style={{ maxHeight: openFaq === i ? 200 : 0 }}>
                  <div className="acc-body-in">{a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
