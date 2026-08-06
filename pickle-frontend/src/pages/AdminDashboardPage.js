// src/pages/AdminDashboardPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { adminApi, productApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './AdminDashboardPage.module.css';

export default function AdminDashboardPage() {
  const { logout } = useAuth();
  const location   = useLocation();
  const navigate   = useNavigate();

  const NAV = [
    { to: '/admin',           label: '📊 Analytics' },
    { to: '/admin/products',  label: '🥒 Products' },
    { to: '/admin/orders',    label: '📦 Orders' },
    { to: '/admin/users',     label: '👥 Users' },
  ];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <div className={styles.brandLabel}>⚙️ Admin Panel</div>
          <div className={styles.brandSub}>Homemade Pickle Store</div>
        </div>
        <nav className={styles.nav}>
          {NAV.map(n => (
            <Link key={n.to} to={n.to}
              className={`${styles.navItem} ${location.pathname === n.to ? styles.navActive : ''}`}>
              {n.label}
            </Link>
          ))}
          <Link to="/" className={styles.navItem}>← Back to Store</Link>
          <button className={styles.navItem} onClick={() => { logout(); navigate('/'); }}>🚪 Logout</button>
        </nav>
      </aside>

      <main className={styles.main}>
        <Routes>
          <Route index           element={<AnalyticsPanel />} />
          <Route path="products" element={<ProductsPanel />} />
          <Route path="orders"   element={<OrdersPanel />} />
          <Route path="users"    element={<UsersPanel />} />
        </Routes>
      </main>
    </div>
  );
}

// ── ANALYTICS PANEL ────────────────────────────────────
function AnalyticsPanel() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.analytics()
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex-center" style={{ height: 300 }}><div className="spinner" /></div>;

  const METRICS = [
    { icon: '💰', label: 'Revenue (Month)', value: `₹${data?.totalRevenue?.toFixed(0) || 0}` },
    { icon: '📦', label: 'Orders (Month)',  value: data?.totalOrdersMonth || 0 },
    { icon: '👥', label: 'Total Customers', value: data?.totalUsers || 0 },
    { icon: '🥒', label: 'Active Products', value: data?.totalProducts || 0 },
  ];

  const BAR_DATA = [
    { m: 'Jan', v: 62 }, { m: 'Feb', v: 74 }, { m: 'Mar', v: 58 },
    { m: 'Apr', v: 89 }, { m: 'May', v: 95 }, { m: 'Jun', v: 124 },
  ];
  const maxV = Math.max(...BAR_DATA.map(b => b.v));

  return (
    <div>
      <h2 className={styles.panelTitle}>Dashboard Overview</h2>

      <div className={styles.metricsGrid}>
        {METRICS.map(m => (
          <div key={m.label} className={styles.metricCard}>
            <div className={styles.metricIcon}>{m.icon}</div>
            <div className={styles.metricNum}>{m.value}</div>
            <div className={styles.metricLabel}>{m.label}</div>
          </div>
        ))}
      </div>

      <div className={styles.chartsRow}>
        {/* Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Monthly Revenue (₹000s)</div>
          <div className={styles.barChart}>
            {BAR_DATA.map((b, i) => (
              <div key={b.m} className={styles.barWrap}>
                <div className={styles.barVal}>₹{b.v}k</div>
                <div
                  className={styles.bar}
                  style={{
                    height: `${(b.v / maxV) * 100}px`,
                    background: i === BAR_DATA.length - 1 ? 'var(--red)' : 'var(--org)',
                    opacity: i === BAR_DATA.length - 1 ? 1 : 0.65,
                  }}
                />
                <div className={styles.barLabel}>{b.m}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pie Legend */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Sales by Category</div>
          <div className={styles.pieLegend}>
            {[
              { label: 'Veg Pickles',  pct: 48, color: 'var(--red)' },
              { label: 'Non-Veg',      pct: 32, color: 'var(--org)' },
              { label: 'Gift Packs',   pct: 12, color: 'var(--yel)' },
              { label: 'Organic',      pct: 8,  color: 'var(--grn)' },
            ].map(p => (
              <div key={p.label} className={styles.pLeg}>
                <div style={{ width: 10, height: 10, borderRadius: 3, background: p.color, flexShrink: 0 }} />
                <span>{p.label}</span>
                <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{p.pct}%</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', height: 14, borderRadius: 7, overflow: 'hidden', marginTop: '1rem' }}>
            <div style={{ width: '48%', background: 'var(--red)' }} />
            <div style={{ width: '32%', background: 'var(--org)' }} />
            <div style={{ width: '12%', background: 'var(--yel)' }} />
            <div style={{ width: '8%',  background: 'var(--grn)' }} />
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className={styles.quickStats}>
        <div className={styles.qStat}>
          <span className={styles.qDot} style={{ background: 'var(--org)' }} />
          <span>Pending Orders: <strong>{data?.pendingOrders || 0}</strong></span>
        </div>
        <div className={styles.qStat}>
          <span className={styles.qDot} style={{ background: '#C62828' }} />
          <span>Out of Stock: <strong>{data?.outOfStock || 0}</strong></span>
        </div>
      </div>
    </div>
  );
}

// ── PRODUCTS PANEL ─────────────────────────────────────
function ProductsPanel() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProd, setEditProd] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await productApi.getAll({ page: 0, size: 20 });
      setProducts(res.data?.content || res.data || []);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await productApi.delete(id);
      toast.success('Product deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Manage Products</h2>
        <button className="btn btn-primary btn-sm" onClick={() => { setEditProd(null); setShowForm(true); }}>
          + Add Product
        </button>
      </div>

      {showForm && (
        <ProductForm
          product={editProd}
          onSave={() => { setShowForm(false); load(); }}
          onCancel={() => setShowForm(false)}
        />
      )}

      {loading ? <div className="spinner" /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>#</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt="" style={{ width: 36, height: 36, borderRadius: 6, objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: 36, height: 36, background: 'var(--cream2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🏺</div>
                      )}
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '.82rem' }}>{p.name}</div>
                        <div style={{ fontSize: '.68rem', color: 'var(--muted)' }}>{p.weight}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-orange">{p.category}</span></td>
                  <td><strong>₹{p.price}</strong> <span style={{ textDecoration: 'line-through', color: 'var(--muted)', fontSize: '.75rem' }}>₹{p.mrpPrice}</span></td>
                  <td>
                    <span style={{ color: p.stockQuantity === 0 ? '#C62828' : 'var(--grn)', fontWeight: 700 }}>
                      {p.stockQuantity === 0 ? '⚠️ Out' : p.stockQuantity}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${p.active ? 'badge-green' : 'badge-red'}`}>
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '.35rem' }}>
                      <button className={styles.editBtn} onClick={() => { setEditProd(p); setShowForm(true); }}>Edit</button>
                      <button className={styles.delBtn}  onClick={() => handleDelete(p.id, p.name)}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── PRODUCT FORM ────────────────────────────────────────
function ProductForm({ product, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    ingredients: product?.ingredients || '',
    price: product?.price || '',
    mrpPrice: product?.mrpPrice || '',
    weight: product?.weight || '',
    stockQuantity: product?.stockQuantity || 0,
    category: product?.category || 'VEG',
    bestseller: product?.bestseller || false,
  });
  const [image, setImage]   = useState(null);
  const [saving, setSaving] = useState(false);

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('product', new Blob([JSON.stringify(form)], { type: 'application/json' }));
      if (image) fd.append('image', image);
      if (product?.id) await productApi.update(product.id, fd);
      else             await productApi.create(fd);
      toast.success(product?.id ? 'Product updated!' : 'Product created!');
      onSave();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save product');
    } finally { setSaving(false); }
  };

  return (
    <div className={styles.formCard}>
      <h3 style={{ marginBottom: '1rem', fontFamily: 'var(--font-head)', color: 'var(--dark)' }}>
        {product ? 'Edit Product' : 'Add New Product'}
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label className="form-label">Name *</label>
          <input className="form-input" value={form.name} onChange={e => f('name', e.target.value)} placeholder="Avakaya Mango Pickle" />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-input" value={form.category} onChange={e => f('category', e.target.value)}>
            {['VEG','NON_VEG','SPICY','GIFT_PACK','ORGANIC','CITRUS'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Price *</label>
          <input className="form-input" type="number" value={form.price} onChange={e => f('price', e.target.value)} placeholder="149" />
        </div>
        <div className="form-group">
          <label className="form-label">MRP Price</label>
          <input className="form-input" type="number" value={form.mrpPrice} onChange={e => f('mrpPrice', e.target.value)} placeholder="199" />
        </div>
        <div className="form-group">
          <label className="form-label">Weight</label>
          <input className="form-input" value={form.weight} onChange={e => f('weight', e.target.value)} placeholder="250g" />
        </div>
        <div className="form-group">
          <label className="form-label">Stock Quantity</label>
          <input className="form-input" type="number" value={form.stockQuantity} onChange={e => f('stockQuantity', parseInt(e.target.value))} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea className="form-input" rows={2} value={form.description} onChange={e => f('description', e.target.value)} placeholder="Describe this pickle..." />
      </div>
      <div className="form-group">
        <label className="form-label">Ingredients</label>
        <input className="form-input" value={form.ingredients} onChange={e => f('ingredients', e.target.value)} placeholder="Mango, Sesame Oil, Salt..." />
      </div>
      <div className="form-group">
        <label className="form-label">Product Image</label>
        <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])}
          style={{ padding: '8px', background: 'var(--cream)', border: '1.5px dashed var(--cream3)', borderRadius: 8, width: '100%', cursor: 'pointer' }} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '1rem' }}>
        <input type="checkbox" id="bs" checked={form.bestseller} onChange={e => f('bestseller', e.target.checked)} style={{ accentColor: 'var(--red)' }} />
        <label htmlFor="bs" style={{ fontSize: '.85rem', cursor: 'pointer' }}>Mark as Bestseller 🔥</label>
      </div>
      <div style={{ display: 'flex', gap: '.75rem' }}>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
        <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

// ── ORDERS PANEL ───────────────────────────────────────
function OrdersPanel() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const r = await adminApi.orders(); setOrders(r.data?.content || r.data || []); }
    catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    try { await adminApi.updateStatus(id, status); toast.success('Status updated!'); load(); }
    catch { toast.error('Failed to update status'); }
  };

  const STATUS_OPTIONS = ['CONFIRMED','PROCESSING','SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'];
  const STATUS_COLOR   = { PENDING:'#FF9800',CONFIRMED:'var(--blu)',SHIPPED:'var(--blu)',DELIVERED:'var(--grn)',CANCELLED:'#C62828' };

  return (
    <div>
      <h2 className={styles.panelTitle}>Manage Orders</h2>
      {loading ? <div className="spinner" /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Items</th><th>Status</th><th>Update</th></tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td><strong>{o.orderNumber}</strong><br /><span style={{ fontSize: '.68rem', color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</span></td>
                  <td style={{ fontSize: '.82rem' }}>{o.user?.name || '—'}<br /><span style={{ color: 'var(--muted)', fontSize: '.7rem' }}>{o.user?.email}</span></td>
                  <td><strong>₹{o.finalAmount}</strong></td>
                  <td>{o.orderItems?.length || '—'}</td>
                  <td>
                    <span className={styles.statusBadge} style={{ color: STATUS_COLOR[o.status] || 'var(--muted)', background: (STATUS_COLOR[o.status] || 'var(--muted)') + '22' }}>
                      {o.status}
                    </span>
                  </td>
                  <td>
                    <select className={styles.statusSelect} defaultValue="" onChange={e => e.target.value && updateStatus(o.id, e.target.value)}>
                      <option value="" disabled>Update</option>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── USERS PANEL ────────────────────────────────────────
function UsersPanel() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { const r = await adminApi.users(); setUsers(r.data?.content || r.data || []); }
    catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleBlock = async (id, name, active) => {
    try {
      await adminApi.toggleBlock(id);
      toast.success(`${name} ${active ? 'blocked' : 'unblocked'}`);
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <h2 className={styles.panelTitle}>Manage Users</h2>
      {loading ? <div className="spinner" /> : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr><th>#</th><th>Name / Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.id}>
                  <td>{i + 1}</td>
                  <td>
                    <div style={{ fontWeight: 700, fontSize: '.82rem' }}>{u.name}</div>
                    <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>{u.email}</div>
                  </td>
                  <td style={{ fontSize: '.82rem' }}>{u.phone || '—'}</td>
                  <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-gold' : 'badge-blue'}`}>{u.role}</span></td>
                  <td><span className={`badge ${u.active ? 'badge-green' : 'badge-red'}`}>{u.active ? 'Active' : 'Blocked'}</span></td>
                  <td>
                    <button
                      className={u.active ? styles.delBtn : styles.editBtn}
                      onClick={() => toggleBlock(u.id, u.name, u.active)}
                    >
                      {u.active ? '🚫 Block' : '✅ Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
