import { useState } from 'react';
import { ShoppingCart, User } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import MobileNav from './MobileNav';

/**
 * Shared site header — same markup/classes as the static demo's
 * `.site-header` across every page, so the existing style.css applies
 * without changes.
 */
export default function Header() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const [navOpen, setNavOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container nav-wrap">
          <Link to="/" className="brand">
            <img src="/images/logo/logo2-removebg.png" alt="ONE ABOVE ALL logo" />
          </Link>
          <nav className="nav-links">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/shop">Shop</NavLink>
            <NavLink to="/customize">Customize &amp; Bulk</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/reviews">Reviews</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <div className="nav-actions">
            <Link className="icon-btn" to="/cart" aria-label="View cart">
              <ShoppingCart className="ico-svg" />
              <span className={`icon-badge${count > 0 ? ' show' : ''}`}>{count}</span>
            </Link>
            <div className={`account-menu${accountOpen ? ' open' : ''}`}>
              <button
                type="button" className="icon-btn account-trigger" aria-label="Account"
                onClick={() => setAccountOpen((v) => !v)}
              >
                <User className="ico-svg" />
              </button>
              {accountOpen && (
                <div className="account-panel">
                  {user ? (
                    <>
                      {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setAccountOpen(false)}>Admin Dashboard</Link>
                      )}
                      <Link to="/orders" onClick={() => setAccountOpen(false)}>My Orders</Link>
                      <Link to="/account/addresses" onClick={() => setAccountOpen(false)}>My Addresses</Link>
                      <button onClick={() => { logout(); setAccountOpen(false); }}>Log Out</button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setAccountOpen(false)}>Log In</Link>
                      <Link to="/signup" onClick={() => setAccountOpen(false)}>Sign Up</Link>
                    </>
                  )}
                </div>
              )}
            </div>
            <Link className="btn btn-primary btn-sm" to="/customize">Get Bulk Pricing</Link>
            <button className={`menu-toggle${navOpen ? ' active' : ''}`} aria-label={navOpen ? 'Close menu' : 'Open menu'} onClick={() => setNavOpen((v) => !v)}>
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>
      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />
    </>
  );
}
