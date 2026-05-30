// src/components/layout/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className="container">
          <div className={styles.grid}>
            {/* Brand */}
            <div className={styles.brand}>
              <div className={styles.logo}>🥒 <span>Homemade</span> Pickle Store</div>
              <p>Bringing the authentic taste of Tamil Nadu kitchens to your doorstep. Made with love, no preservatives, delivered fresh.</p>
              <div className={styles.socials}>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className={styles.social}>📘</a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className={styles.social}>📸</a>
                <a href="https://youtube.com"   target="_blank" rel="noreferrer" className={styles.social}>▶️</a>
                <a href="https://twitter.com"   target="_blank" rel="noreferrer" className={styles.social}>🐦</a>
              </div>
            </div>

            {/* Shop */}
            <div className={styles.col}>
              <h4>Shop</h4>
              <ul>
                <li><Link to="/products">All Pickles</Link></li>
                <li><Link to="/products?category=VEG">Veg Pickles</Link></li>
                <li><Link to="/products?category=NON_VEG">Non-Veg Pickles</Link></li>
                <li><Link to="/products?category=GIFT_PACK">Gift Packs</Link></li>
                <li><Link to="/products?category=ORGANIC">Organic Range</Link></li>
              </ul>
            </div>

            {/* Help */}
            <div className={styles.col}>
              <h4>Help</h4>
              <ul>
                <li><Link to="/dashboard">Track Order</Link></li>
                <li><Link to="/">Returns Policy</Link></li>
                <li><Link to="/">FAQ</Link></li>
                <li><Link to="/">Contact Us</Link></li>
                <li><Link to="/">Shipping Info</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div className={styles.col}>
              <h4>Company</h4>
              <ul>
                <li><Link to="/">About Us</Link></li>
                <li><Link to="/">Blog & Recipes</Link></li>
                <li><Link to="/">Health Benefits</Link></li>
                <li><Link to="/">Careers</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className={styles.trustBar}>
        <div className="container">
          <div className={styles.badges}>
            <div className={styles.badge}><span>🚚</span> Free delivery ₹499+</div>
            <div className={styles.badge}><span>🌿</span> No preservatives</div>
            <div className={styles.badge}><span>🥇</span> FSSAI Certified</div>
            <div className={styles.badge}><span>🔒</span> Secure payments</div>
            <div className={styles.badge}><span>↩️</span> Easy returns</div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className={styles.bottom}>
        <div className="container">
          <div className={styles.bottomInner}>
            <p>© 2025 Homemade Pickle Store. Made with ❤️ in Tamil Nadu. All rights reserved.</p>
            <div className={styles.legal}>
              <Link to="/">Privacy Policy</Link>
              <Link to="/">Terms of Service</Link>
              <Link to="/">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
