import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, EyeOff } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import useSEO from '../hooks/useSEO';

export default function Login() {
  useSEO({ title: 'Log In', noindex: true, path: '/login' });
  const { login, resendOtp, user } = useAuth();
  const navigate = useNavigate();

  // Already logged in — don't show the login form at all, just send them
  // where they'd actually want to go instead of letting /login sit open.
  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/orders', { replace: true });
  }, [user, navigate]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resending, setResending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setNeedsVerification(false);
    try {
      const { user } = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/orders');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed.');
      setNeedsVerification(err.response?.status === 403);
    }
  }

  async function onResendAndVerify() {
    setResending(true);
    try {
      await resendOtp(email);
      navigate('/signup', { state: { verifyEmail: email } });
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
            <Link to="/">Home</Link><span>/</span><span>Log In</span>
          </div>
          <div className="reveal in" style={{ maxWidth: 460, margin: '0 auto', textAlign: 'center' }}>
            <span className="eyebrow-badge sky" style={{ justifyContent: 'center' }}><Heart className="ico-svg" /> Welcome back</span>
            <h1 className="nowrap-heading" style={{ marginTop: 18, fontSize: 'clamp(2rem,4vw,2.7rem)' }}>Log In</h1>
            <p style={{ margin: '12px 0 28px', color: 'var(--ink-soft)' }}>Track your orders and check out faster.</p>

            <div className="form-card" style={{ padding: 32, textAlign: 'left' }}>
              {error && <div className="auth-error show">{error}</div>}
              <form onSubmit={onSubmit}>
                <div className="form-field">
                  <label>Email</label>
                  <input type="email" placeholder="you@email.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="form-field">
                  <label>Password</label>
                  <div className="password-field">
                    <input type={showPassword ? 'text' : 'password'} placeholder="••••••••" required value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" className="toggle-visibility" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                      {showPassword ? <EyeOff className="ico-svg" /> : <Eye className="ico-svg" />}
                    </button>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-block">Log In</button>
              </form>
              {needsVerification && (
                <button type="button" className="admin-mini-btn" style={{ marginTop: 14 }} disabled={resending} onClick={onResendAndVerify}>
                  {resending ? 'Sending…' : 'Resend verification code'}
                </button>
              )}
            </div>

            <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
