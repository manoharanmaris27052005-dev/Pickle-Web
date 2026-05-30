// src/components/layout/Navbar.js
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { productApi } from '../../services/api';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled]     = useState(false);
  const [search, setSearch]         = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [menuOpen, setMenuOpen]     = useState(false);
  const [userMenu, setUserMenu]     = useState(false);
  const searchRef = useRef();
  const debounceRef = useRef();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const handleSearch = (e) => {
    const q = e.target.value;
    setSearch(q);
    clearTimeout(debounceRef.current);
    if (q.length < 2) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await productApi.search(q, 0);
        setSuggestions(res.data.content?.slice(0, 5) || []);
      } catch { setSuggestions([]); }
    }, 350);
  };

  const handleSuggestion = (id) => {
    setSuggestions([]); setSearch('');
    navigate(`/products/${id}`);
  };

  const handleLogout = () => { logout(); navigate('/'); setUserMenu(false); };

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>🥒</span>
          <span className={styles.logoText}>
            <span className={styles.logoMain}>Homemade</span>
            <span className={styles.logoSub}>Pickle Store</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className={styles.links}>
          <Link to="/"          className={styles.link}>Home</Link>
          <Link to="/products"  className={styles.link}>Products</Link>
          <Link to="/products?category=VEG"     className={styles.link}>Veg</Link>
          <Link to="/products?category=NON_VEG" className={styles.link}>Non-Veg</Link>
          <Link to="/products?category=GIFT_PACK" className={styles.link}>Gifts</Link>
        </div>

        {/* Search */}
        <div className={styles.searchWrap} ref={searchRef}>
          <div className={styles.searchBox}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="Search pickles..."
              value={search}
              onChange={handleSearch}
              onBlur={() => setTimeout(() => setSuggestions([]), 200)}
              className={styles.searchInput}
            />
          </div>
          {suggestions.length > 0 && (
            <div className={styles.suggestions}>
              {suggestions.map(p => (
                <div key={p.id} className={styles.suggestion} onMouseDown={() => handleSuggestion(p.id)}>
                  <span>{p.name}</span>
                  <span className={styles.suggPrice}>₹{p.price}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className={styles.actions}>
          {/* Cart */}
          <Link to="/cart" className={styles.cartBtn}>
            <span>🛒</span>
            {itemCount > 0 && <span className={styles.cartBadge}>{itemCount}</span>}
          </Link>

          {/* User */}
          {user ? (
            <div className={styles.userWrap}>
              <button className={styles.userBtn} onClick={() => setUserMenu(v => !v)}>
                <span className={styles.userAvatar}>{user.name?.[0]?.toUpperCase()}</span>
                <span className={styles.userName}>{user.name?.split(' ')[0]}</span>
                <span>▾</span>
              </button>
              {userMenu && (
                <div className={styles.dropdown}>
                  <Link to="/dashboard" className={styles.dropItem} onClick={() => setUserMenu(false)}>📦 My Orders</Link>
                  <Link to="/dashboard/profile" className={styles.dropItem} onClick={() => setUserMenu(false)}>👤 Profile</Link>
                  <Link to="/dashboard/wishlist" className={styles.dropItem} onClick={() => setUserMenu(false)}>❤️ Wishlist</Link>
                  {isAdmin && <Link to="/admin" className={styles.dropItem} onClick={() => setUserMenu(false)}>⚙️ Admin Panel</Link>}
                  <hr className={styles.dropDivider} />
                  <button className={styles.dropItem} onClick={handleLogout}>🚪 Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
          )}

          {/* Hamburger */}
          <button className={styles.hamburger} onClick={() => setMenuOpen(v => !v)}>
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/"          className={styles.mobileLink}>Home</Link>
          <Link to="/products"  className={styles.mobileLink}>All Products</Link>
          <Link to="/products?category=VEG"      className={styles.mobileLink}>Veg Pickles</Link>
          <Link to="/products?category=NON_VEG"  className={styles.mobileLink}>Non-Veg Pickles</Link>
          <Link to="/products?category=GIFT_PACK" className={styles.mobileLink}>Gift Packs</Link>
          <Link to="/cart"      className={styles.mobileLink}>🛒 Cart ({itemCount})</Link>
          {user ? (
            <>
              <Link to="/dashboard" className={styles.mobileLink}>📦 My Orders</Link>
              {isAdmin && <Link to="/admin" className={styles.mobileLink}>⚙️ Admin</Link>}
              <button className={styles.mobileLink} onClick={handleLogout}>🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className={styles.mobileLink}>Sign In</Link>
              <Link to="/register" className={styles.mobileLink}>Create Account</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
