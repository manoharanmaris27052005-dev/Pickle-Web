// src/pages/LoginPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './AuthPages.module.css';

export default function LoginPage() {
  const { login }  = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}! 🥒`);
      navigate(user.role === 'ADMIN' ? '/admin' : '/');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Invalid email or password');
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.leftBadge}>🥒 Welcome Back!</div>
        <h2 className={styles.leftTitle}>Sign In to<br /><em>Your Account</em></h2>
        <p className={styles.leftDesc}>Access your orders, wishlist & exclusive member deals!</p>
        <div className={styles.benefits}>
          {['Track orders in real-time','View wishlist & saved items','Reorder favorites in one click','Exclusive member-only deals'].map(b => (
            <div key={b} className={styles.benefit}><span className={styles.bDot}/>{b}</div>
          ))}
        </div>
        <div className={styles.leftDeco}>🫙</div>
      </div>

      <div className={styles.right}>
        <h3 className={styles.formTitle}>Welcome Back</h3>
        <p className={styles.formSub}>Sign in to your Homemade Pickle Store account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="priya@example.com"
              value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{position:'relative'}}>
              <input className="form-input" type={showPass ? 'text' : 'password'} placeholder="Your password"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required
                style={{paddingRight:'40px'}} />
              <button type="button" onClick={() => setShowPass(v=>!v)} className={styles.eyeBtn}>
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <div className={styles.rememberRow}>
            <label className={styles.checkLabel}><input type="checkbox" style={{accentColor:'var(--red)'}} /> Remember me</label>
            <span className={styles.forgotLink} onClick={() => toast('📧 Reset link sent!')}>Forgot Password?</span>
          </div>
          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{marginTop:'.5rem'}}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div className={styles.divider}><span>or</span></div>

        <button className={styles.googleBtn} onClick={() => toast('🔵 Google OAuth...')}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p className={styles.switchText}>Don't have an account? <Link to="/register" className={styles.switchLink}>Create free</Link></p>
      </div>
    </div>
  );
}
