// src/pages/UserDashboardPage.js
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { orderApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './DashboardPage.module.css';

const STATUS_COLOR = {
  PENDING:'var(--org)',CONFIRMED:'var(--blu)',PROCESSING:'var(--blu)',
  SHIPPED:'var(--blu)',OUT_FOR_DELIVERY:'var(--org)',DELIVERED:'var(--grn)',
  CANCELLED:'#C62828',REFUNDED:'#C62828'
};

export default function UserDashboardPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const NAV = [
    { to:'/dashboard',          label:'📦 My Orders' },
    { to:'/dashboard/wishlist', label:'❤️ Wishlist' },
    { to:'/dashboard/profile',  label:'👤 Profile' },
    { to:'/dashboard/addresses',label:'📍 Addresses' },
  ];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.profile}>
          <div className={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div className={styles.profileName}>{user?.name}</div>
          <div className={styles.profileEmail}>{user?.email}</div>
        </div>
        <nav className={styles.nav}>
          {NAV.map(n => (
            <Link key={n.to} to={n.to}
              className={`${styles.navItem} ${location.pathname===n.to?styles.navActive:''}`}>
              {n.label}
            </Link>
          ))}
          <button className={styles.navItem} onClick={() => { logout(); navigate('/'); }}>🚪 Logout</button>
        </nav>
      </aside>
      <main className={styles.main}>
        <Routes>
          <Route index          element={<OrdersPanel />} />
          <Route path="wishlist"  element={<WishlistPanel />} />
          <Route path="profile"   element={<ProfilePanel />} />
          <Route path="addresses" element={<AddressesPanel />} />
        </Routes>
      </main>
    </div>
  );
}

function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    orderApi.getAll().then(r => setOrders(r.data?.content || r.data || [])).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  return (
    <div>
      <h2 className={styles.panelTitle}>My Orders</h2>
      <div className={styles.statsRow}>
        <div className={styles.stat}><div className={styles.statNum}>{orders.length}</div><div className={styles.statLbl}>Total Orders</div></div>
        <div className={styles.stat}><div className={styles.statNum}>{orders.filter(o=>o.status==='DELIVERED').length}</div><div className={styles.statLbl}>Delivered</div></div>
        <div className={styles.stat}><div className={styles.statNum}>₹{orders.reduce((s,o)=>s+(o.finalAmount||0),0).toFixed(0)}</div><div className={styles.statLbl}>Total Spent</div></div>
      </div>
      {loading ? <div className="spinner"/> : orders.length===0 ? (
        <div className={styles.empty}><div style={{fontSize:'3rem'}}>📦</div><p>No orders yet. <Link to="/products" style={{color:'var(--org)'}}>Shop now!</Link></p></div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead><tr><th>Order ID</th><th>Date</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong></td>
                  <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>₹{o.finalAmount}</td>
                  <td><span className={styles.statusBadge} style={{color:STATUS_COLOR[o.status]||'var(--muted)',background:STATUS_COLOR[o.status]+'22'}}>{o.status}</span></td>
                  <td><button className={styles.actionBtn} onClick={()=>toast(`📦 Tracking ${o.orderNumber}...`)}>Track</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function WishlistPanel() {
  return (
    <div>
      <h2 className={styles.panelTitle}>My Wishlist</h2>
      <div className={styles.empty}><div style={{fontSize:'3rem'}}>❤️</div><p>Your wishlist is empty. <Link to="/products" style={{color:'var(--org)'}}>Browse pickles!</Link></p></div>
    </div>
  );
}

function ProfilePanel() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.name||'', phone: user?.phone||'', address: user?.address||'' });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try { await authApi.updateProfile(form); toast.success('Profile updated!'); }
    catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <h2 className={styles.panelTitle}>My Profile</h2>
      <div className={styles.formCard}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem'}}>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={user?.email||''} disabled /></div>
        </div>
        <div className="form-group"><label className="form-label">Phone</label><input className="form-input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
        <div className="form-group"><label className="form-label">Address</label><textarea className="form-input" rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} /></div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Saving...':'Save Changes'}</button>
      </div>
    </div>
  );
}

function AddressesPanel() {
  const { user } = useAuth();
  return (
    <div>
      <h2 className={styles.panelTitle}>Saved Addresses</h2>
      {user?.address ? (
        <div className={styles.addrCard}>
          <div className={styles.addrTag}>🏠 Home (Default)</div>
          <p className={styles.addrText}>{user.address}</p>
          <button className={styles.actionBtn} onClick={()=>toast('✏️ Edit address...')}>Edit</button>
        </div>
      ) : (
        <div className={styles.empty}><p>No addresses saved. Add one during checkout!</p></div>
      )}
    </div>
  );
}
