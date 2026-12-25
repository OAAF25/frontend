import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Sparkles, Plus, MapPin, Home as HomeIcon, Building2, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import BottomSheet from '../components/BottomSheet';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import useSEO from '../hooks/useSEO';

const fmt = (n) => '₹' + Number(n).toLocaleString('en-IN');

export default function Cart() {
  useSEO({ title: 'Your Cart', noindex: true, path: '/cart' });
  const { items, setQty, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [addressesLoaded, setAddressesLoaded] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [payment, setPayment] = useState('COD');
  const [placing, setPlacing] = useState(false);
  const [waName, setWaName] = useState(user?.name || '');
  const [waPhone, setWaPhone] = useState(user?.phone || '');
  const [waAddress, setWaAddress] = useState('');
  const [promo, setPromo] = useState(null);
  const [checkoutOption, setCheckoutOption] = useState(null); // 'address' | 'whatsapp' | null
  const [shippingQuote, setShippingQuote] = useState(null); // { live, modes: [{mode,fee}], flat_fee, unserviceable }
  const [shippingMode, setShippingMode] = useState('Surface');
  const [quoting, setQuoting] = useState(false);

  useEffect(() => {
    api.get('/promo/first100').then(({ data }) => setPromo(data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get('/addresses').then(({ data }) => {
      setAddresses(data.addresses);
      setAddressesLoaded(true);
      const def = data.addresses.find((a) => Number(a.is_default)) || data.addresses[0];
      if (def) setSelectedAddressId(def.id);
    });
  }, [user]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) || null;

  // Live Surface/Express quote for the cart's real weight + the selected
  // address's pincode. Re-fetched whenever the address, payment method, or
  // cart changes. This is a preview only — the server re-computes and
  // charges the authoritative amount at checkout regardless of what this
  // returns.
  useEffect(() => {
    if (!selectedAddress || !items.length) { setShippingQuote(null); return; }
    let cancelled = false;
    setQuoting(true);
    api.post('/shipping/quote', {
      items: items.map((it) => ({ product_id: it.product_id, qty: it.qty })),
      pin: selectedAddress.pin,
      payment_method: payment,
    }).then(({ data }) => {
      if (cancelled) return;
      setShippingQuote(data);
      if (data.live && data.modes.length && !data.modes.some((m) => m.mode === shippingMode)) {
        setShippingMode(data.modes[0].mode);
      }
    }).catch(() => { if (!cancelled) setShippingQuote(null); })
      .finally(() => { if (!cancelled) setQuoting(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAddress?.pin, payment, items.length, total]);

  // Preview only — the server re-computes and charges the authoritative amount.
  const freeDeliveryAt = promo?.free_delivery_threshold ?? 1499;
  const flatDeliveryFee = shippingQuote?.flat_fee ?? promo?.delivery_fee ?? 49;
  const liveModes = shippingQuote?.live ? shippingQuote.modes : null;
  const deliveryFee = total >= freeDeliveryAt
    ? 0
    : liveModes
      ? (liveModes.find((m) => m.mode === shippingMode)?.fee ?? flatDeliveryFee)
      : flatDeliveryFee;
  const promoActive = !!promo?.active;
  const discount = promoActive ? Math.round(total * 0.10 * 100) / 100 : 0;
  const discountRatio = total > 0 ? discount / total : 0;

  const gstConfigured = !!promo?.gst_configured;
  const intraState = gstConfigured && selectedAddress
    && (selectedAddress.state || '').trim().toLowerCase() === (promo.business_state || '').trim().toLowerCase();

  let taxableValue = 0;
  let gstAmount = 0;
  if (gstConfigured) {
    items.forEach((it) => {
      const lineGross = it.price * it.qty;
      const lineTaxable = lineGross - Math.round(lineGross * discountRatio * 100) / 100;
      taxableValue += lineTaxable;
      gstAmount += lineTaxable * ((it.gst_rate ?? 18) / 100);
    });
    taxableValue = Math.round(taxableValue * 100) / 100;
    gstAmount = Math.round(gstAmount * 100) / 100;
  } else {
    taxableValue = Math.round((total - discount) * 100) / 100;
  }
  const cgstAmount = intraState ? Math.round((gstAmount / 2) * 100) / 100 : 0;
  const sgstAmount = intraState ? Math.round((gstAmount - cgstAmount) * 100) / 100 : 0;
  const igstAmount = gstConfigured && !intraState ? gstAmount : 0;

  const grandTotal = Math.round((taxableValue + gstAmount + deliveryFee) * 100) / 100;

  function addressPayload() {
    const a = selectedAddress;
    return { name: a.name, phone: a.phone, line: a.line, city: a.city, state: a.state, pin: a.pin };
  }

  async function placeOrder(e) {
    e.preventDefault();
    if (!selectedAddress) return;
    setPlacing(true);
    try {
      if (payment === 'Razorpay') {
        await payWithRazorpay();
      } else {
        await api.post('/orders', { items, address: addressPayload(), payment_method: 'COD', shipping_mode: shippingMode });
        clearCart();
        navigate('/orders', { replace: true });
      }
    } catch (err) {
      if (err.message !== 'Payment cancelled.') {
        alert(err.response?.data?.error || err.message || 'Could not place the order.');
      }
    } finally {
      setPlacing(false);
    }
  }

  async function payWithRazorpay() {
    if (!window.Razorpay) {
      alert('Payment is still loading — please try again in a moment.');
      return;
    }

    const address = addressPayload();
    const { data } = await api.post('/payments/razorpay/order', { items, address, shipping_mode: shippingMode });

    await new Promise((resolve, reject) => {
      const rzp = new window.Razorpay({
        key: data.key_id,
        order_id: data.order_id,
        amount: data.amount,
        currency: 'INR',
        name: 'ONE ABOVE ALL',
        description: 'Handmade pouches',
        image: '/images/logo/logoo.png',
        prefill: { name: address.name, contact: address.phone },
        theme: { color: '#B4616F' },
        // One combined list (no separate "Recommended" section, no duplicate
        // UPI entry) with UPI listed first, since most customers pay via UPI.
        config: {
          display: {
            blocks: {
              payment_methods: {
                name: 'Payment Methods',
                instruments: [
                  { method: 'upi' },
                  { method: 'card' },
                  { method: 'netbanking' },
                  { method: 'wallet' },
                  { method: 'paylater' },
                ],
              },
            },
            sequence: ['block.payment_methods'],
            preferences: { show_default_blocks: false },
          },
        },
        handler: async (response) => {
          try {
            // Items/address aren't resent here — the backend already has
            // them from the /payments/razorpay/order call, keyed by this
            // same Razorpay order id, which is what it actually trusts.
            await api.post('/orders', {
              payment_method: 'Razorpay',
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCart();
            navigate('/orders', { replace: true });
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        modal: {
          ondismiss: () => reject(new Error('Payment cancelled.')),
        },
      });
      rzp.on('payment.failed', () => reject(new Error('Payment failed. Please try again.')));
      rzp.open();
    });
  }

  function sendOnWhatsApp() {
    if (!items.length) return;
    let msg = "Hi ONE ABOVE ALL! I'd like to order:\n";
    items.forEach((l) => { msg += `- ${l.name} x ${l.qty}\n`; });
    if (waName || waPhone || waAddress) {
      msg += '\nDelivery details:';
      if (waName) msg += `\nName: ${waName}`;
      if (waPhone) msg += `\nPhone: ${waPhone}`;
      if (waAddress) msg += `\nAddress: ${waAddress}`;
    }
    msg += '\n\nPlease share availability and final pricing. Thank you!';
    window.open(`https://wa.me/918882878046?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }

  return (
    <Layout>
      <PageHeader crumb="Cart" eyebrow="Almost there" title="Your Cart" />

      <section className="section-pad-sm">
        <div className="container">
          <div className="two-col" style={{ alignItems: 'start' }}>
            <div>
              <div className="form-card reveal" style={{ padding: 28 }}>
                {items.length ? (
                  items.map((l) => (
                    <div className="cart-row" key={l.row_key}>
                      <img src={l.image} alt={l.name} />
                      <div className="info"><strong>{l.name}</strong><span>{fmt(l.price)} / pc{l.size ? ` · Size: ${l.size}` : ''}</span></div>
                      <div className="qty-stepper" style={{ transform: 'scale(.85)' }}>
                        <button type="button" onClick={() => setQty(l.row_key, l.qty - 1)}>−</button>
                        <input type="number" min={1} value={l.qty} onChange={(e) => setQty(l.row_key, parseInt(e.target.value, 10) || 1)} />
                        <button type="button" onClick={() => setQty(l.row_key, l.qty + 1)}>+</button>
                      </div>
                      <span className="cart-line-total">{fmt(l.price * l.qty)}</span>
                    </div>
                  ))
                ) : (
                  <div className="cart-empty">
                    <ShoppingCart className="ico-svg" />
                    <p>Your cart is empty.</p>
                    <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Shop Pouches</Link>
                  </div>
                )}
              </div>
            </div>

            <div>
              {!user && (
                <div className="form-card reveal" style={{ padding: 28, marginBottom: 20 }}>
                  <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>Log in to check out</h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-soft)', marginBottom: 18 }}>Create an account or log in so we can save your order and let you track delivery.</p>
                  <Link to="/login" className="btn btn-primary btn-block" style={{ marginBottom: 10 }}>Log In</Link>
                  <Link to="/signup" className="btn btn-outline btn-block">Sign Up</Link>
                </div>
              )}

              {!!items.length && (
                <div className="form-card reveal" style={{ padding: 0, overflow: 'hidden' }}>
                  <div className="accordion" style={{ gap: 0 }}>
                    {!!user && (
                      <div className={`acc-item${checkoutOption === 'address' ? ' open' : ''}`} style={{ boxShadow: 'none', borderRadius: 0, borderBottom: '1px solid var(--cream-soft)' }}>
                        <button type="button" className="acc-head" onClick={() => setCheckoutOption(checkoutOption === 'address' ? null : 'address')}>
                          <span>Delivery Address &amp; Checkout</span><Plus className="ico-svg" />
                        </button>
                        <div className="acc-body" style={{ maxHeight: checkoutOption === 'address' ? 2000 : 0 }}>
                          <div className="acc-body-in" style={{ padding: '0 28px 28px' }}>
                            {addressesLoaded && !addresses.length && (
                              <div className="empty-state">
                                <MapPin className="ico-svg" />
                                <p>Add a delivery address to continue.</p>
                                <Link to="/account/addresses" className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Add Delivery Address</Link>
                              </div>
                            )}

                            {!!selectedAddress && (
                              <form onSubmit={placeOrder}>
                                <h3 style={{ fontSize: '1.05rem', marginBottom: 12 }}>Delivering To</h3>
                                <div className="form-field" style={{ background: 'var(--cream-soft)', borderRadius: 'var(--radius-sm)', padding: 16, marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                                      <strong style={{ fontSize: '0.95rem' }}>{selectedAddress.name}</strong>
                                      <button type="button" style={{ flexShrink: 0, background: 'none', border: 'none', padding: 0, color: 'var(--sky-ink)', fontWeight: 600, fontSize: '0.86rem', cursor: 'pointer' }} onClick={() => setPickerOpen(true)}>
                                        Change
                                      </button>
                                    </div>
                                    <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', margin: '4px 0 0', lineHeight: 1.5 }}>
                                      {selectedAddress.line}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.pin}
                                    </p>
                                    <p style={{ fontSize: '0.84rem', color: 'var(--ink-soft)', margin: '4px 0 0' }}>{selectedAddress.phone}</p>
                                  </div>
                                </div>

                                <h3 style={{ fontSize: '1.05rem', margin: '20px 0 14px' }}>Payment Method</h3>
                                <div className="pay-methods">
                                  <label className="pay-method">
                                    <input type="radio" name="pay" value="COD" checked={payment === 'COD'} onChange={() => setPayment('COD')} />
                                    <span><span className="pm-name">Cash on Delivery</span><span className="pm-note">Pay when your pouch arrives</span></span>
                                  </label>
                                  <label className="pay-method">
                                    <input type="radio" name="pay" value="Razorpay" checked={payment === 'Razorpay'} onChange={() => setPayment('Razorpay')} />
                                    <span><span className="pm-name">UPI / Card</span><span className="pm-note">Pay securely via Razorpay</span></span>
                                  </label>
                                </div>

                                {liveModes && liveModes.length > 0 && (
                                  <>
                                    <h3 style={{ fontSize: '1.05rem', margin: '20px 0 14px' }}>Delivery Speed</h3>
                                    <div className="pay-methods">
                                      {liveModes.map((m) => (
                                        <label className="pay-method" key={m.mode}>
                                          <input type="radio" name="shipMode" value={m.mode} checked={shippingMode === m.mode} onChange={() => setShippingMode(m.mode)} />
                                          <span>
                                            <span className="pm-name">{m.mode} {fmt(m.fee)}</span>
                                            <span className="pm-note">{m.mode === 'Express' ? '3–4 days' : '5–7 days'}</span>
                                          </span>
                                        </label>
                                      ))}
                                    </div>
                                  </>
                                )}
                                {shippingQuote?.unserviceable && (
                                  <p style={{ fontSize: '0.8rem', color: 'var(--rose-dark)', marginTop: 10 }}>
                                    Couldn't fetch a live delivery estimate for this pincode — the standard delivery fee will apply.
                                  </p>
                                )}

                                {promoActive && (
                                  <div className="policy-note" style={{ marginTop: 20 }}>
                                    <Sparkles className="ico-svg" />
                                    <span>You're one of our first 100 customers — <strong>10% off</strong> this order, automatically applied! Only {promo.remaining} spot{promo.remaining === 1 ? '' : 's'} left.</span>
                                  </div>
                                )}

                                <div className="order-summary-box" style={{ marginTop: 20 }}>
                                  <div className="row"><span>Subtotal</span><strong>{fmt(total)}</strong></div>
                                  {promoActive && (
                                    <div className="row"><span>First 100 discount (10%)</span><strong>−{fmt(discount)}</strong></div>
                                  )}
                                  <div className="row"><span>Taxable Value</span><strong>{fmt(taxableValue)}</strong></div>
                                  {gstConfigured && intraState && (
                                    <>
                                      <div className="row"><span>CGST</span><strong>{fmt(cgstAmount)}</strong></div>
                                      <div className="row"><span>SGST</span><strong>{fmt(sgstAmount)}</strong></div>
                                    </>
                                  )}
                                  {gstConfigured && !intraState && (
                                    <div className="row"><span>IGST</span><strong>{fmt(igstAmount)}</strong></div>
                                  )}
                                  <div className="row">
                                    <span>Delivery</span>
                                    <strong>{deliveryFee === 0 ? 'FREE' : fmt(deliveryFee)}</strong>
                                  </div>
                                  {deliveryFee > 0 && (
                                    <p style={{ fontSize: '0.78rem', color: 'var(--ink-soft)', margin: '4px 0 0' }}>
                                      Free delivery on orders above {fmt(freeDeliveryAt)}
                                    </p>
                                  )}
                                  <div className="row total"><span>Total</span><strong>{fmt(grandTotal)}</strong></div>
                                </div>

                                <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: 18 }} disabled={placing}>
                                  {placing ? 'Placing…' : 'Place Order'}
                                </button>
                              </form>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className={`acc-item${checkoutOption === 'whatsapp' ? ' open' : ''}`} style={{ boxShadow: 'none', borderRadius: 0 }}>
                      <button type="button" className="acc-head" onClick={() => setCheckoutOption(checkoutOption === 'whatsapp' ? null : 'whatsapp')}>
                        <span>Prefer WhatsApp?</span><Plus className="ico-svg" />
                      </button>
                      <div className="acc-body" style={{ maxHeight: checkoutOption === 'whatsapp' ? 900 : 0 }}>
                        <div className="acc-body-in" style={{ padding: '0 28px 28px' }}>
                          <p style={{ fontSize: '0.86rem', color: 'var(--ink-soft)', marginBottom: 14 }}>Add your delivery details (optional) and send these items straight to us on WhatsApp.</p>
                          <div className="form-field" style={{ marginBottom: 10 }}>
                            <input type="text" placeholder="Your name" value={waName} onChange={(e) => setWaName(e.target.value)} />
                          </div>
                          <div className="form-field" style={{ marginBottom: 10 }}>
                            <input type="tel" placeholder="Phone number" value={waPhone} onChange={(e) => setWaPhone(e.target.value)} />
                          </div>
                          <div className="form-field" style={{ marginBottom: 14 }}>
                            <textarea placeholder="Delivery address" rows={2} value={waAddress} onChange={(e) => setWaAddress(e.target.value)}></textarea>
                          </div>
                          <button type="button" className="btn btn-wa btn-block" onClick={sendOnWhatsApp}>
                            <i className="fa-brands fa-whatsapp"></i> Send Cart on WhatsApp
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <BottomSheet open={pickerOpen} onClose={() => setPickerOpen(false)} title="Select Delivery Address">
        <div style={{ padding: '0 28px 28px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Link to="/account/addresses" className="addr-add-new">
            <span>+ Add New Address</span>
            <ChevronRight className="ico-svg" />
          </Link>

          {addresses.map((a) => {
            const selected = a.id === selectedAddressId;
            return (
              <div
                key={a.id}
                className="pay-method"
                style={{ alignItems: 'flex-start', cursor: 'pointer' }}
                onClick={() => { setSelectedAddressId(a.id); setPickerOpen(false); }}
              >
                <div className="addr-icon-box">
                  {a.label?.toLowerCase() === 'home' ? <HomeIcon className="ico-svg" /> : <Building2 className="ico-svg" />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="pm-name">{a.name}</span>
                    {selected && <span className="eyebrow-badge sky" style={{ fontSize: '0.68rem' }}>Selected</span>}
                  </div>
                  <span className="pm-note" style={{ display: 'block', marginTop: 2 }}>{a.line}, {a.city}, {a.state}, {a.pin}</span>
                  <span className="pm-note" style={{ display: 'block' }}>{a.phone}</span>
                </div>
              </div>
            );
          })}
        </div>
      </BottomSheet>
    </Layout>
  );
}
