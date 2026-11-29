import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import { Link } from 'react-router-dom';
import useSEO from '../hooks/useSEO';

const LAST_UPDATED = 'November 2026';

function Section({ icon, color, title, children }) {
  return (
    <div className="form-card reveal" style={{ padding: 28, marginBottom: 18 }}>
      <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}>
        <i className={`fa-solid ${icon}`} style={{ color: `var(--${color})`, marginRight: 8 }}></i> {title}
      </h3>
      <div style={{ color: 'var(--ink-soft)', fontSize: '0.9rem', lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}

const plainList = { margin: '10px 0 0', paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 10 };

export default function Terms() {
  useSEO({
    title: 'Terms & Conditions and Privacy Policy',
    description: "ONE ABOVE ALL's Terms & Conditions and Privacy Policy — what data we collect, how we use it, and the rules that govern using this site.",
    path: '/terms',
    noindex: true,
  });

  return (
    <Layout>
      <PageHeader crumb="Terms & Conditions" eyebrow="Please read before creating an account" title="Terms & Conditions and Privacy Policy">
        <p>Last updated: {LAST_UPDATED}</p>
      </PageHeader>

      <section className="section-pad">
        <div className="container" style={{ maxWidth: 820, margin: '0 auto' }}>
          <p style={{ color: 'var(--ink-soft)', marginBottom: 28 }}>
            This page explains the rules for using ONE ABOVE ALL ("we", "us", "our"), and exactly what
            personal data we collect when you create an account or place an order, why we collect it,
            and who else (if anyone) it's shared with. By creating an account, you agree to everything below.
          </p>

          <Section icon="fa-user-plus" color="rose-dark" title="1. Account & Eligibility">
            <ul style={plainList}>
              <li>You must provide accurate, current information (name, email, phone) when signing up.</li>
              <li>You're responsible for keeping your password confidential and for all activity under your account.</li>
              <li>One account per person — don't create accounts using someone else's details without permission.</li>
              <li>We may suspend or close accounts used for fraud, abuse, or to violate these terms.</li>
            </ul>
          </Section>

          <Section icon="fa-database" color="sky" title="2. What Data We Collect">
            <p style={{ marginBottom: 10 }}>We only collect what's needed to run this store and serve you properly:</p>
            <ul style={plainList}>
              <li><strong>Account details:</strong> name, email address, phone number, and a securely hashed password (we never store or see your actual password — it's one-way hashed with Argon2id before it ever touches our database).</li>
              <li><strong>Order &amp; delivery details:</strong> shipping address, phone number, and the items you order, so we can fulfil and deliver your order.</li>
              <li><strong>Payment information:</strong> we never see or store your card, UPI, or bank details. Payments are processed entirely by Razorpay, a PCI-DSS compliant payment gateway; we only retain the payment/order reference ID and status (success, refunded, etc.) needed for your order record.</li>
              <li><strong>Return/exchange evidence:</strong> if you request a return or exchange, any photos you upload are stored securely on our servers to verify the claim.</li>
              <li><strong>Communications:</strong> messages you send via our Contact form, so we can respond to you.</li>
              <li><strong>Session cookie:</strong> a single technical cookie that keeps you logged in. We don't use advertising or third-party tracking cookies.</li>
            </ul>
          </Section>

          <Section icon="fa-gears" color="mint" title="3. How We Use Your Data">
            <ul style={plainList}>
              <li>To create and manage your account, and let you log in securely.</li>
              <li>To process, pack, ship, and deliver your orders.</li>
              <li>To send you transactional emails about your account and orders — signup verification code, order confirmation, out-for-delivery (with your delivery OTP), delivery confirmation, cancellation, and return/exchange status updates. These are operational emails, not marketing — we don't send promotional email blasts.</li>
              <li>To review and process return/exchange requests and any resulting refunds.</li>
              <li>To respond to messages sent through our Contact form.</li>
              <li>To detect and prevent fraud, abuse, and security issues (e.g. repeated login or signup attempts).</li>
            </ul>
          </Section>

          <Section icon="fa-share-nodes" color="peach" title="4. Who We Share Data With">
            <p style={{ marginBottom: 10 }}>We don't sell your data. It's shared only with the service providers that help us actually run the store:</p>
            <ul style={plainList}>
              <li><strong>Razorpay</strong> — to securely process your payment. They receive what's needed to complete the transaction; we don't receive or store your card/bank details in return.</li>
              <li><strong>Delhivery</strong> (our courier/logistics partner) — your name, delivery address, and phone number, so they can deliver your order (and, for approved returns, arrange pickup of the item from your address).</li>
              <li><strong>Brevo</strong> (our transactional email provider) — your name and email address, solely to deliver the account/order emails described above.</li>
            </ul>
            <p style={{ marginTop: 10 }}>None of these partners are permitted to use your data for their own marketing.</p>
          </Section>

          <Section icon="fa-clock-rotate-left" color="lav" title="5. Data Retention">
            <ul style={plainList}>
              <li>Account and order data is kept for as long as your account is active, and afterwards as needed to meet legal, accounting, or tax obligations.</li>
              <li>If you sign up but never verify your email, the unverified signup details (including the OTP) automatically expire and are not turned into an account.</li>
              <li>You can request deletion of your account and personal data at any time — see Section 7.</li>
            </ul>
          </Section>

          <Section icon="fa-shield-halved" color="sky" title="6. Security">
            <ul style={plainList}>
              <li>Passwords are hashed (never stored in plain text) using the Argon2id algorithm.</li>
              <li>Account creation requires verifying your email via a one-time code before any account is actually created.</li>
              <li>All data in transit is protected by HTTPS, and we never store full card/bank details on our own servers.</li>
            </ul>
          </Section>

          <Section icon="fa-user-shield" color="rose-dark" title="7. Your Rights">
            <p>You can, at any time, contact us at <a href="mailto:oaa.fashion25@gmail.com" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>oaa.fashion25@gmail.com</a> to:</p>
            <ul style={plainList}>
              <li>Request a copy of the personal data we hold about you.</li>
              <li>Ask us to correct inaccurate details.</li>
              <li>Request deletion of your account and personal data (subject to what we're legally required to keep, e.g. order records for tax purposes).</li>
            </ul>
          </Section>

          <Section icon="fa-rotate-left" color="mint" title="8. Returns, Exchanges & Orders">
            <p>
              Orders, cancellations, returns and exchanges are governed by our{' '}
              <Link to="/return-policy" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>Return &amp; Exchange Policy</Link>, which forms part of these terms.
            </p>
          </Section>

          <Section icon="fa-scale-balanced" color="peach" title="9. Liability">
            <ul style={plainList}>
              <li>Our pouches are handmade — minor natural variations in colour, stitching, or material are normal and not considered defects.</li>
              <li>We're not liable for delays caused by our courier partner or events outside our reasonable control.</li>
              <li>Nothing here limits any rights you have under applicable Indian consumer protection law.</li>
            </ul>
          </Section>

          <Section icon="fa-pen" color="lav" title="10. Changes to These Terms">
            <p>We may update this page from time to time as the business or applicable law changes. Continuing to use your account after an update means you accept the revised terms.</p>
          </Section>

          <Section icon="fa-gavel" color="sky" title="11. Governing Law">
            <p>These terms are governed by the laws of India. Any disputes are subject to the jurisdiction of the courts in India.</p>
          </Section>

          <p style={{ textAlign: 'center', marginTop: 32, color: 'var(--ink-soft)', fontSize: '0.9rem' }}>
            Questions about this policy? Reach out via our <Link to="/contact" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>Contact page</Link>.
          </p>
        </div>
      </section>
    </Layout>
  );
}
