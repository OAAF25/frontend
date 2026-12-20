import { useState } from 'react';
import { ListChecks, Tags, Calculator, Minus, Plus, CheckCircle2, Users, Gem, Gift, PartyPopper, Briefcase, PenTool } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import WhatsAppIcon from '../components/WhatsAppIcon';
import CustomSelect from '../components/CustomSelect';
import useSEO from '../hooks/useSEO';

const WA_NUMBER = '918882878046';
const fmtINR = (n) => '₹' + Number(n).toLocaleString('en-IN');
const tierFor = (qty) => (qty >= 200 ? 12 : qty >= 50 ? 13 : 15);

const STEPS = [
  ['Choose Your Base', 'Silk brocade keychain pouch or premium PU leather envelope pouch.'],
  ['Pick Colours', 'Select from our in-stock shades or request a custom colour match.'],
  ['Add Your Touch', 'Monogram, initials, a branded tag, or custom packaging on request.'],
  ['Confirm Quantity', 'Retail for single pieces, or unlock bulk pricing from 50 pieces up.'],
];

const GREAT_FOR = [
  [Gem, 'Jewellery Businesses', 'Premium packaging that makes every order feel like a gift.'],
  [Gift, 'Gifting & Favours', 'Birthday returns, baby showers and party favours, personalised.'],
  [PartyPopper, 'Wedding Favours', 'Monogrammed pouches your guests will actually keep and use.'],
  [Briefcase, 'Corporate Gifting', 'Branded pouches for employee hampers and client gifting.'],
];

export default function Customize() {
  useSEO({
    title: 'Customize & Bulk Orders',
    description: 'Customize your pouch with monograms, branded tags or custom packaging, and get bulk pricing from 50 pieces — perfect for businesses and gifting.',
    path: '/customize',
  });
  const [qty, setQty] = useState(50);
  const [form, setForm] = useState({
    Name: '', Phone: '', 'Pouch type': '', Quantity: '', Colours: '',
    Size: 'Not sure yet', Customization: 'No customization needed', Notes: '',
  });
  const [showMsg, setShowMsg] = useState(false);

  const clampQty = (n) => Math.max(1, Math.min(1000, n));
  const unit = tierFor(qty);
  const total = unit * qty;
  const waMsg = encodeURIComponent(
    `Hi ONE ABOVE ALL! I'd like to confirm this bulk quote:\n` +
    `- Quantity: ${qty} pcs\n- Price: ${fmtINR(unit)} / pc\n- Estimated total: ${fmtINR(total)}\n\n` +
    `Please confirm availability and final pricing. Thank you!`
  );

  function submitOrder(e) {
    e.preventDefault();
    const required = ['Name', 'Phone', 'Pouch type', 'Quantity'];
    if (required.some((k) => !form[k]?.trim())) {
      alert('Please fill in all required fields');
      return;
    }
    let msg = "Hi ONE ABOVE ALL! I'd like to place a custom order.\n";
    Object.entries(form).forEach(([k, v]) => { if (v) msg += `- ${k}: ${v}\n`; });
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    setShowMsg(true);
    setTimeout(() => setShowMsg(false), 6000);
    setForm({ Name: '', Phone: '', 'Pouch type': '', Quantity: '', Colours: '', Size: 'Not sure yet', Customization: 'No customization needed', Notes: '' });
  }

  return (
    <Layout>
      <PageHeader crumb="Customize &amp; Bulk" eyebrow="Made to order" title="Customize Your Pouch, Your Way">
        <p>Pick a fabric, choose your colours and let us know the quantity — from a single gift pouch to hundreds for your business.</p>
      </PageHeader>

      {/* STEPS */}
      <section className="section-pad-sm">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: 640, position: 'relative' }}>
            <span className="sticker gold" style={{ top: '-14px', right: '10%', fontSize: '1.1rem', transform: 'rotate(-7deg)' }}>it's easy ✦</span>
            <span className="eyebrow-badge lav"><ListChecks className="ico-svg" /> How it works</span>
            <h2 className="nowrap-heading">Four simple steps</h2>
          </div>
          <div className="steps-grid">
            {STEPS.map(([title, text], i) => (
              <div className="step-box reveal" style={{ '--i': i }} key={title}>
                <div className="num">{i + 1}</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING TABLE */}
      <section className="section-pad-sm bg-cream-soft">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto', maxWidth: 640 }}>
            <span className="eyebrow-badge gold"><Tags className="ico-svg" /> Transparent pricing</span>
            <h2 className="nowrap-heading">Retail &amp; bulk pricing</h2>
            <p>Exact quotes depend on fabric, size and customization — these are our standard starting prices.</p>
          </div>
          <div className="price-table-card reveal">
            <div className="table-scroll">
              <table className="price-table">
                <thead><tr><th>Order Type</th><th>Quantity</th><th>Price</th><th></th></tr></thead>
                <tbody>
                  <tr><td><strong>Retail / Single Piece</strong></td><td>1 – 49 pcs</td><td>Starting at ₹15/pc</td><td></td></tr>
                  <tr className="highlight"><td><strong>Small Bulk</strong></td><td>50 – 199 pcs</td><td>Starting at ₹13/pc</td><td><span className="tier-badge">Popular</span></td></tr>
                  <tr><td><strong>Business Bulk</strong></td><td>200+ pcs</td><td>Starting at ₹12/pc</td><td><span className="tier-badge">Best</span></td></tr>
                </tbody>
              </table>
            </div>
            <p className="text-center" style={{ marginTop: 14, fontSize: '0.82rem', color: 'var(--ink-faint)' }}>Pricing shown is for our mini keychain pouches. Leather &amp; large pouches are quoted separately on WhatsApp.</p>
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section className="section-pad">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge sky"><Calculator className="ico-svg" /> Try it yourself</span>
            <h2 className="nowrap-heading">Bulk Pricing Calculator</h2>
            <p>Drag the slider or type a quantity to estimate your price per piece.</p>
          </div>
          <div className="calc-card reveal">
            <div>
              <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--plum-deep)' }}>Quantity</label>
              <div className="qty-stepper" style={{ marginTop: 12 }}>
                <button aria-label="Decrease by 10" onClick={() => setQty((q) => clampQty(q - 10))}><Minus className="ico-svg" /></button>
                <input type="number" min={1} max={1000} value={qty} onChange={(e) => setQty(clampQty(parseInt(e.target.value, 10) || 1))} />
                <button aria-label="Increase by 10" onClick={() => setQty((q) => clampQty(q + 10))}><Plus className="ico-svg" /></button>
              </div>
              <div className="range-wrap">
                <input type="range" min={1} max={500} value={qty} onChange={(e) => setQty(clampQty(parseInt(e.target.value, 10) || 1))} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--ink-faint)', marginTop: 6 }}>
                  <span>1 pc</span><span>500 pcs</span>
                </div>
              </div>
              {qty >= 50 && (
                <span className="calc-badge"><CheckCircle2 className="ico-svg" /> Bulk pricing unlocked</span>
              )}
            </div>
            <div className="calc-result">
              <div className="unit-price">₹{unit} <span>/ pc</span></div>
              <div className="total">Estimated total: <strong>{fmtINR(total)}</strong> for {qty} pcs</div>
              <a
                href={`https://wa.me/${WA_NUMBER}?text=${waMsg}`} target="_blank" rel="noopener"
                className="btn btn-wa btn-block" style={{ marginTop: 20 }}
              >
                <WhatsAppIcon /> Confirm This Quote
              </a>
            </div>
          </div>
          <p className="text-center reveal" style={{ marginTop: 18, fontSize: '0.78rem', color: 'var(--ink-faint)' }}>This calculator gives an estimate only — DM us to confirm final pricing based on fabric and customization.</p>
        </div>
      </section>

      {/* GREAT FOR */}
      <section className="section-pad bg-cream-soft">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge mint"><Users className="ico-svg" /> Who orders in bulk</span>
            <h2 className="nowrap-heading">Great for...</h2>
          </div>
          <div className="feature-strip">
            {GREAT_FOR.map(([Icon, title, text], i) => (
              <div className="feature-box reveal" style={{ '--i': i }} key={title}>
                <div className="ico"><Icon className="ico-svg" /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ORDER FORM */}
      <section className="section-pad" id="order-form">
        <div className="container">
          <div className="section-head center reveal" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
            <span className="eyebrow-badge peach"><PenTool className="ico-svg" /> Let's build it together</span>
            <h2 className="nowrap-heading">Tell Us What You Have In Mind</h2>
            <p>Fill this out and we'll open WhatsApp with your request ready to send.</p>
          </div>
          <div className="form-card reveal" style={{ maxWidth: 760, margin: '0 auto' }}>
            <form onSubmit={submitOrder}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Your Name *</label>
                  <input type="text" placeholder="Full name" required value={form.Name} onChange={(e) => setForm({ ...form, Name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>WhatsApp Number *</label>
                  <input type="tel" placeholder="e.g. 98765 43210" required value={form.Phone} onChange={(e) => setForm({ ...form, Phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Pouch Type *</label>
                  <CustomSelect
                    value={form['Pouch type']} onChange={(v) => setForm({ ...form, 'Pouch type': v })}
                    options={[['', 'Select one'], ['Keychain Pouch (Silk Brocade)', 'Keychain Pouch (Silk Brocade)'], ['Leather Envelope Pouch', 'Leather Envelope Pouch'], ['Large Storage Pouch', 'Large Storage Pouch'], ['Not sure yet', 'Not sure yet']]}
                  />
                </div>
                <div className="form-field">
                  <label>Quantity *</label>
                  <input type="number" min={1} placeholder="e.g. 100" required value={form.Quantity} onChange={(e) => setForm({ ...form, Quantity: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Preferred Colour(s)</label>
                  <input type="text" placeholder="e.g. Blush pink, Navy" value={form.Colours} onChange={(e) => setForm({ ...form, Colours: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Preferred Size</label>
                  <CustomSelect
                    value={form.Size} onChange={(v) => setForm({ ...form, Size: v })}
                    options={['Not sure yet', '7 x 5 cm (Mini Keychain)', '7 x 6 cm (Classic Keychain)', '9 x 7 cm (Medium Pouch)', '12 x 7 cm (Large Pouch)', '17 x 6 cm (Envelope Clutch)', 'Custom size (mention in notes)'].map((s) => [s, s])}
                  />
                </div>
                <div className="form-field">
                  <label>Customization</label>
                  <CustomSelect
                    value={form.Customization} onChange={(v) => setForm({ ...form, Customization: v })}
                    options={['No customization needed', 'Add monogram / initials', 'Add branded tag / logo', 'Custom gift packaging'].map((s) => [s, s])}
                  />
                </div>
                <div className="form-field full">
                  <label>Tell us more about your order</label>
                  <textarea placeholder="Occasion, deadline, reference images, anything else we should know..." value={form.Notes} onChange={(e) => setForm({ ...form, Notes: e.target.value })}></textarea>
                </div>
              </div>
              <button type="submit" className="btn btn-wa btn-block"><WhatsAppIcon /> Send Request on WhatsApp</button>
              <div className={`form-msg${showMsg ? ' show' : ''}`}><CheckCircle2 className="ico-svg" /> Opening WhatsApp with your request — just hit send!</div>
            </form>
          </div>
        </div>
      </section>
    </Layout>
  );
}
