import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Signup() {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await signup(form);
      showToast('Account created! Please log in.', 'fa-circle-check');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed.');
    }
  }

  return (
    <Layout>
      <section className="section-pad">
        <div className="container">
          <div className="breadcrumb" style={{ justifyContent: 'flex-start', marginBottom: 22 }}>
            <Link to="/">Home</Link><span>/</span><span>Sign Up</span>
          </div>
          <div className="reveal in" style={{ maxWidth: 460, margin: '0 auto', textAlign: 'center' }}>
            <span className="eyebrow-badge peach" style={{ justifyContent: 'center' }}><i className="fa-solid fa-gift"></i> Join OAA</span>
            <h1 className="nowrap-heading" style={{ marginTop: 18, fontSize: 'clamp(2rem,4vw,2.7rem)' }}>Create Your Account</h1>
            <p style={{ margin: '12px 0 28px', color: 'var(--ink-soft)' }}>Order pouches, save your details and track every delivery.</p>

            <div className="form-card" style={{ padding: 32, textAlign: 'left' }}>
              {error && <div className="auth-error show">{error}</div>}
              <form onSubmit={onSubmit}>
                <div className="form-field">
                  <label>Full Name</label>
                  <input type="text" placeholder="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Email</label>
                  <input type="email" placeholder="you@email.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Phone</label>
                  <input type="tel" placeholder="98765 43210" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Password</label>
                  <input type="password" placeholder="At least 4 characters" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary btn-block">Create Account</button>
              </form>
            </div>

            <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
