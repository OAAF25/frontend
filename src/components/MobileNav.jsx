import { NavLink } from 'react-router-dom';
import { Gauge, Home, ShoppingBag, SwatchBook, Info, Star, Mail, Package, LogOut, LogIn, UserPlus } from 'lucide-react';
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
        <NavLink to="/admin" onClick={onClose}><Gauge className="ico-svg" /> Admin Dashboard</NavLink>
      )}
      <NavLink to="/" end onClick={onClose}><Home className="ico-svg" /> Home</NavLink>
      <NavLink to="/shop" onClick={onClose}><ShoppingBag className="ico-svg" /> Shop</NavLink>
      <NavLink to="/customize" onClick={onClose}><SwatchBook className="ico-svg" /> Customize &amp; Bulk</NavLink>
      <NavLink to="/about" onClick={onClose}><Info className="ico-svg" /> About</NavLink>
      <NavLink to="/reviews" onClick={onClose}><Star className="ico-svg" /> Reviews</NavLink>
      <NavLink to="/contact" onClick={onClose}><Mail className="ico-svg" /> Contact</NavLink>
      {user ? (
        <>
          <NavLink to="/orders" onClick={onClose}><Package className="ico-svg" /> My Orders</NavLink>
          <button type="button" className="mobile-nav-logout" onClick={handleLogout}>
            <LogOut className="ico-svg" /> Log Out
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login" onClick={onClose}><LogIn className="ico-svg" /> Log In</NavLink>
          <NavLink to="/signup" onClick={onClose}><UserPlus className="ico-svg" /> Sign Up</NavLink>
        </>
      )}
      <a className="btn btn-wa btn-block" href="https://wa.me/918882878046" target="_blank" rel="noopener">
        <WhatsAppIcon /> Order on WhatsApp
      </a>
    </nav>
  );
}
