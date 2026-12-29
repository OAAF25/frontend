import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Gift, Mail, Eye, EyeOff } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useSEO from '../hooks/useSEO';

export default function Signup() {
  useSEO({ title: 'Sign Up', noindex: true, path: '/signup' });
  const { signup, verifyEmail, resendOtp, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Already logged in — don't show the signup form at all.
  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/orders', { replace: true });
  }, [user, navigate]);
  const incomingEmail = location.state?.verifyEmail || '';
  const [form, setForm] = useState({ name: '', email: incomingEmail, phone: '', password: '', accepted_terms: false });
  const [error, setError] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(!!incomingEmail);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailValid = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(form.email);
  const phoneValid = /^[6-9][0-9]{9}$/.test(form.phone);
  const emailError = touched.email && form.email && !emailValid ? 'Please enter a valid email address.' : '';
  const phoneError = touched.phone && form.phone && !phoneValid
    ? (form.phone.length < 10 ? 'Phone number must be 10 digits.' : 'Enter a valid 10-digit mobile number.')
    : '';
  const termsError = submitted && !form.accepted_terms ? 'You must agree to the Terms & Conditions and Privacy Policy.' : '';

  function markTouched(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setTouched({ email: true, phone: true });
    setSubmitted(true);
    if (!form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!phoneValid) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!form.accepted_terms) {
      setError('You must agree to the Terms & Conditions and Privacy Policy to create an account.');
      return;
    }
    try {
      await signup(form);
      setAwaitingOtp(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed.');
    }
  }

  async function onVerify(e) {
    e.preventDefault();
    setError('');
    setVerifying(true);
    try {
      await verifyEmail(form.email, otp);
      showToast('Email verified — welcome to ONE ABOVE ALL!', 'fa-circle-check');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not verify your email.');
    } finally {
      setVerifying(false);
    }
  }

  async function onResend() {
    setResending(true);
    setError('');
    try {
      await resendOtp(form.email);
      showToast('A new code has been sent to your email.', 'fa-envelope');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not resend the code.');
    } finally {
      setResending(false);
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
            {!awaitingOtp ? (
              <>
                <span className="eyebrow-badge peach" style={{ justifyContent: 'center' }}><Gift className="ico-svg" /> Join OAA</span>
                <h1 className="nowrap-heading" style={{ marginTop: 18, fontSize: 'clamp(2rem,4vw,2.7rem)' }}>Create Your Account</h1>
                <p style={{ margin: '12px 0 28px', color: 'var(--ink-soft)' }}>Order pouches, save your details and track every delivery.</p>

                <div className="form-card" style={{ padding: 32, textAlign: 'left' }}>
                  {error && <div className="auth-error show">{error}</div>}
                  <form onSubmit={onSubmit} noValidate>
                    <div className="form-field">
                      <label>Full Name</label>
                      <input type="text" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="form-field">
                      <label>Email</label>
                      <input
                        type="email" placeholder="you@email.com" value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        onBlur={() => markTouched('email')}
                        style={emailError ? { borderColor: 'var(--rose-dark)' } : undefined}
                      />
                      {emailError && <p style={{ color: 'var(--rose-dark)', fontSize: '0.8rem', marginTop: 6 }}>{emailError}</p>}
                    </div>
                    <div className="form-field">
                      <label>Phone</label>
                      <input
                        type="tel" placeholder="9876543210" inputMode="numeric" maxLength={10}
                        value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                        onBlur={() => markTouched('phone')}
                        style={phoneError ? { borderColor: 'var(--rose-dark)' } : undefined}
                      />
                      {phoneError && <p style={{ color: 'var(--rose-dark)', fontSize: '0.8rem', marginTop: 6 }}>{phoneError}</p>}
                    </div>
                    <div className="form-field">
                      <label>Password</label>
                      <div className="password-field">
                        <input type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                        <button type="button" className="toggle-visibility" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                          {showPassword ? <EyeOff className="ico-svg" /> : <Eye className="ico-svg" />}
                        </button>
                      </div>
                    </div>
                    <div className="form-field" style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: termsError ? 4 : 20 }}>
                      <input
                        type="checkbox" id="accept-terms" checked={form.accepted_terms}
                        onChange={(e) => setForm({ ...form, accepted_terms: e.target.checked })}
                        style={{ width: 18, height: 18, marginTop: 2, flexShrink: 0, accentColor: 'var(--rose-dark)' }}
                      />
                      <label htmlFor="accept-terms" style={{ fontWeight: 400, fontSize: '0.85rem', color: 'var(--ink-soft)', cursor: 'pointer' }}>
                        I agree to the <Link to="/terms" target="_blank" rel="noopener" style={{ color: 'var(--rose-dark)', fontWeight: 600 }}>Terms &amp; Conditions and Privacy Policy</Link>.
                      </label>
                    </div>
                    {termsError && <p style={{ color: 'var(--rose-dark)', fontSize: '0.8rem', marginBottom: 16 }}>{termsError}</p>}
                    <button type="submit" className="btn btn-primary btn-block">
                      Create Account
                    </button>
                  </form>
                </div>

                <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
              </>
            ) : (
              <>
                <span className="eyebrow-badge peach" style={{ justifyContent: 'center' }}><Mail className="ico-svg" /> Check your inbox</span>
                <h1 className="nowrap-heading" style={{ marginTop: 18, fontSize: 'clamp(2rem,4vw,2.7rem)' }}>Verify Your Email</h1>
                <p style={{ margin: '12px 0 28px', color: 'var(--ink-soft)' }}>We sent a 6-digit code to <strong>{form.email}</strong>. Enter it below to finish creating your account.</p>

                <div className="form-card" style={{ padding: 32, textAlign: 'left' }}>
                  {error && <div className="auth-error show">{error}</div>}
                  <form onSubmit={onVerify}>
                    <div className="form-field">
                      <label>Verification Code</label>
                      <input
                        type="text" inputMode="numeric" maxLength={6} placeholder="123456" required
                        value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                        style={{ fontSize: '1.3rem', letterSpacing: '0.3em', textAlign: 'center' }}
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={verifying}>
                      {verifying ? 'Verifying…' : 'Verify & Continue'}
                    </button>
                  </form>
                  <button type="button" className="admin-mini-btn" style={{ marginTop: 14 }} disabled={resending} onClick={onResend}>
                    {resending ? 'Sending…' : "Didn't get a code? Resend"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
