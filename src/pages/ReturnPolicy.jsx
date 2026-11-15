import Layout from '../components/Layout';
import PageHeader from '../components/PageHeader';
import useSEO from '../hooks/useSEO';

export default function ReturnPolicy() {
  useSEO({
    title: 'Return & Exchange Policy',
    description: 'Our 7-day return and exchange policy for damaged, defective or incorrect products — how it works and how refunds are processed.',
    path: '/return-policy',
  });
  return (
    <Layout>
      <PageHeader crumb="Return & Exchange Policy" eyebrow="We've got you covered" title="Our Return & Exchange Policy">
        <p>Here's how returns and exchanges work at ONE ABOVE ALL.</p>
      </PageHeader>

      <section className="section-pad">
        <div className="container">
          <div className="two-col" style={{ maxWidth: 900, margin: '0 auto' }}>
            <div className="form-card reveal" style={{ padding: 28 }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}><i className="fa-solid fa-rotate-left" style={{ color: 'var(--rose-dark)', marginRight: 8 }}></i> Return Policy</h3>
              <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem' }}>Customers can request a return within 7 days of delivery in case of a damaged, defective, or incorrect product.</p>
            </div>
            <div className="form-card reveal" style={{ padding: 28 }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: 10 }}><i className="fa-solid fa-right-left" style={{ color: 'var(--rose-dark)', marginRight: 8 }}></i> Exchange Policy</h3>
              <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem' }}>Exchange requests can be made within 7 days of delivery for damaged, defective, or incorrect products.</p>
            </div>
          </div>
          <ul className="check-list" style={{ maxWidth: 720, margin: '28px auto 0' }}>
            <li><i className="fa-solid fa-circle-check"></i> Customised products are generally not eligible for return or exchange, unless damaged, defective or incorrect.</li>
            <li><i className="fa-solid fa-circle-check"></i> Order details and relevant photos/videos are required for verification.</li>
            <li><i className="fa-solid fa-circle-check"></i> Refunds for approved returns are processed to the original payment method, wherever applicable.</li>
          </ul>
          <p style={{ textAlign: 'center', marginTop: 32, color: 'var(--ink-soft)', fontSize: '0.9rem' }}>
            Already have an order you'd like to return or exchange? Head to <a href="/orders" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>My Orders</a> and use the Return / Exchange option on the delivered item.
          </p>
        </div>
      </section>
    </Layout>
  );
}
