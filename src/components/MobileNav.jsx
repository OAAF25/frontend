import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WhatsAppIcon from './WhatsAppIcon';
import useScrollLock from '../hooks/useScrollLock';

export default function MobileNav({ open, onClose }) {
  const { user, logout } = useAuth();
  useScrollLock(open);

  function handleLogout() {
    logout();
    onClose();
  }

  return (
    <nav className={`mobile-nav${open ? ' open' : ''}`}>
      {user?.role === 'admin' && (
        <NavLink to="/admin" onClick={onClose}><i className="fa-solid fa-gauge"></i> Admin Dashboard</NavLink>
      )}
      <NavLink to="/" end onClick={onClose}><i className="fa-solid fa-house"></i> Home</NavLink>
      <NavLink to="/shop" onClick={onClose}><i className="fa-solid fa-bag-shopping"></i> Shop</NavLink>
      <NavLink to="/customize" onClick={onClose}><i className="fa-solid fa-palette"></i> Customize &amp; Bulk</NavLink>
      <NavLink to="/about" onClick={onClose}><i className="fa-solid fa-circle-info"></i> About</NavLink>
      <NavLink to="/reviews" onClick={onClose}><i className="fa-solid fa-star"></i> Reviews</NavLink>
      <NavLink to="/contact" onClick={onClose}><i className="fa-solid fa-envelope"></i> Contact</NavLink>
      {user ? (
        <>
          <NavLink to="/orders" onClick={onClose}><i className="fa-solid fa-box"></i> My Orders</NavLink>
          <button type="button" className="mobile-nav-logout" onClick={handleLogout}>
            <i className="fa-solid fa-right-from-bracket"></i> Log Out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" onClick={onClose}><i className="fa-solid fa-right-to-bracket"></i> Log In</NavLink>
          <NavLink to="/signup" onClick={onClose}><i className="fa-solid fa-user-plus"></i> Sign Up</NavLink>
        </>
      )}
      <a className="btn btn-wa btn-block" href="https://wa.me/918882878046" target="_blank" rel="noopener">
        <WhatsAppIcon /> Order on WhatsApp
      </a>
    </nav>
  );
}
