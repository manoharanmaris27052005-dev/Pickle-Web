// src/pages/RegisterPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './AuthPages.module.css';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'', address:'' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const strength = (() => {
    let s = 0;
    if (form.password.length >= 8) s++;
    if (/[A-Z]/.test(form.password)) s++;
    if (/[0-9]/.test(form.password)) s++;
    if (/[^A-Za-z0-9]/.test(form.password)) s++;
    return s;
  })();
  const strengthColors = ['#e0d0c0','#e53935','#FF9800','#FFC107','#4CAF50'];
  const strengthLabels = ['','Weak','Fair','Good','Strong 💪'];

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (!/^\d{10}$/.test(form.phone))   { toast.error('Enter valid 10-digit phone'); return; }
    setLoading(true);
    try {
      const user = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password, address: form.address });
      toast.success(`Welcome to Homemade Pickle Store, ${user.name}! 🎉`);
      navigate('/');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className={styles.page}>
      <div className={styles.left}>
        <div className={styles.leftBadge}>🌶️ Join 50,000+ Pickle Lovers</div>
        <h2 className={styles.leftTitle}>Create Your<br /><em>Account</em></h2>
        <p className={styles.leftDesc}>Get exclusive deals, order tracking & personalized pickle recommendations!</p>
        <div className={styles.benefits}>
          {['Free delivery on first order','Early access to seasonal specials','Exclusive member-only discounts','Save addresses for faster checkout'].map(b => (
            <div key={b} className={styles.benefit}><span className={styles.bDot}/>{b}</div>
          ))}
        </div>
        <div className={styles.leftDeco}>🏺</div>
      </div>

      <div className={styles.right}>
        <h3 className={styles.formTitle}>Create Account</h3>
        <p className={styles.formSub}>Fill in your details to get started</p>

        <form onSubmit={handleSubmit}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="Priya Kumar" value={form.name} onChange={e=>f('name',e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-input" placeholder="9876543210" maxLength={10} value={form.phone} onChange={e=>f('phone',e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-input" type="email" placeholder="priya@example.com" value={form.email} onChange={e=>f('email',e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Delivery Address</label>
            <input className="form-input" placeholder="123, Anna Nagar, Chennai..." value={form.address} onChange={e=>f('address',e.target.value)} />
          </div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <div style={{position:'relative'}}>
                <input className="form-input" type={showPass?'text':'password'} placeholder="Min 8 chars" value={form.password} onChange={e=>f('password',e.target.value)} required style={{paddingRight:'40px'}} />
                <button type="button" onClick={()=>setShowPass(v=>!v)} className={styles.eyeBtn}>{showPass?'🙈':'👁️'}</button>
              </div>
              {form.password && (
                <>
                  <div style={{display:'flex',gap:'3px',marginTop:'5px'}}>
                    {[0,1,2,3].map(i=><div key={i} style={{flex:1,height:'3px',borderRadius:'2px',background:i<strength?strengthColors[strength]:'#e0d0c0',transition:'.3s'}}/>)}
                  </div>
                  <div style={{fontSize:'.68rem',color:strengthColors[strength],marginTop:'3px'}}>{strengthLabels[strength]}</div>
                </>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input className="form-input" type="password" placeholder="Re-enter" value={form.confirm} onChange={e=>f('confirm',e.target.value)} required
                style={{borderColor: form.confirm && form.confirm!==form.password ? '#C62828' : form.confirm ? 'var(--grn)' : ''}} />
              {form.confirm && form.confirm!==form.password && <div className="form-error">Passwords don't match</div>}
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{marginTop:'.5rem'}}>
            {loading ? 'Creating Account...' : 'Create My Account 🎉'}
          </button>
        </form>

        <p className={styles.switchText}>Already have an account? <Link to="/login" className={styles.switchLink}>Sign In</Link></p>
      </div>
    </div>
  );
}
