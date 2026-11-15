import { Link } from 'react-router-dom';
import WhatsAppIcon from './WhatsAppIcon';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="footer-brand">
              <img src="/images/logo/logo2-removebg.png" alt="ONE ABOVE ALL logo" />
            </div>
            <p>A small, growing lifestyle brand crafting handmade mini pouches and everyday essentials — designed and packed with care, one stitch at a time.</p>
            <div className="footer-social">
              <a href="https://instagram.com/oneaboveall.store" target="_blank" rel="noopener" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
              <a href="https://wa.me/918882878046" target="_blank" rel="noopener" aria-label="WhatsApp"><WhatsAppIcon /></a>
              <a href="#" title="Add your Facebook link" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop">All Pouches</Link></li>
              <li><Link to="/shop">Keychain Pouches</Link></li>
              <li><Link to="/shop">Leather Pouches</Link></li>
              <li><Link to="/customize">Custom &amp; Bulk Orders</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">Our Story</Link></li>
              <li><Link to="/reviews">Reviews</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/contact">FAQs</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Get In Touch</h4>
            <ul>
              <li><a href="https://wa.me/918882878046" target="_blank" rel="noopener"><WhatsAppIcon />&nbsp; +91 88828 78046</a></li>
              <li><Link to="/contact">Send a message</Link></li>
              <li><a href="#">Ships Pan-India</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} One Above All. All rights reserved.</span>
          <span>Demo website · Understand your pouch, care for it gently 🖤</span>
        </div>
      </div>
    </footer>
  );
}
