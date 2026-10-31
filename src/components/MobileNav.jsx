import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WhatsAppIcon from './WhatsAppIcon';

export default function MobileNav({ open, onClose }) {
  const { user } = useAuth();

  useEffect(() => {
    if (open) { document.body.style.overflow = 'hidden'; }
    else { document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <nav className={`mobile-nav${open ? ' open' : ''}`}>
      <NavLink to="/" end onClick={onClose}>Home</NavLink>
      <NavLink to="/shop" onClick={onClose}>Shop</NavLink>
      <NavLink to="/customize" onClick={onClose}>Customize &amp; Bulk</NavLink>
      <NavLink to="/about" onClick={onClose}>About</NavLink>
      <NavLink to="/reviews" onClick={onClose}>Reviews</NavLink>
      <NavLink to="/contact" onClick={onClose}>Contact</NavLink>
      <NavLink to={user ? '/orders' : '/login'} onClick={onClose}>{user ? 'My Orders' : 'Log In'}</NavLink>
      <a className="btn btn-wa btn-block" href="https://wa.me/918882878046" target="_blank" rel="noopener">
        <WhatsAppIcon /> Order on WhatsApp
      </a>
    </nav>
  );
}
