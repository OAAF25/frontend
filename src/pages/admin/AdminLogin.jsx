import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLogin() {
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed.');
    }
  }

  return (
    <section className="section-pad">
      <div className="container" style={{ maxWidth: 420, margin: '0 auto', textAlign: 'center' }}>
        <h1 className="nowrap-heading">Admin Login</h1>
        <div className="form-card" style={{ textAlign: 'left', marginTop: 20 }}>
          {error && <div className="auth-error show">{error}</div>}
          <form onSubmit={onSubmit}>
            <div className="form-field">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Log In</button>
          </form>
        </div>
      </div>
    </section>
  );
}
