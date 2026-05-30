// ============================================================
// FILE: src/pages/OrderTrackingPage.js
// Add route in App.js:
//   <Route path="/track/:id" element={<ProtectedRoute><OrderTrackingPage /></ProtectedRoute>} />
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const STATE_STYLES = {
  done:      { bg: '#e8f5e9', border: '#2E7D32', icon: '#2E7D32', lineColor: '#2E7D32' },
  current:   { bg: '#FFF3E0', border: '#E65C00', icon: '#E65C00', lineColor: '#E65C00' },
  pending:   { bg: 'var(--cream2)', border: 'var(--cream3)', icon: 'var(--muted)', lineColor: 'var(--cream3)' },
  cancelled: { bg: '#FFEBEE', border: '#C62828', icon: '#C62828', lineColor: '#C62828' },
};

export default function OrderTrackingPage() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/orders/${id}/tracking`);
      setData(res.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load tracking info');
    } finally { setLoading(false); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <div className="flex-center" style={{ height: '60vh' }}>
      <div className="spinner" />
    </div>
  );

  if (error) return (
    <div style={{ textAlign: 'center', padding: '3rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
      <h3>{error}</h3>
      <button className="btn btn-primary mt-2" onClick={() => navigate('/dashboard')}>← My Orders</button>
    </div>
  );

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: 640 }}>
        <button
          onClick={() => navigate('/dashboard')}
          style={{ background: 'none', border: 'none', color: 'var(--org)', cursor: 'pointer', fontSize: '.85rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '.35rem' }}
        >
          ← My Orders
        </button>

        <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '1.5rem', marginBottom: '.25rem' }}>
          Order Tracking
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '.82rem', marginBottom: '2rem' }}>
          {data.orderNumber}
        </p>

        {/* Status Card */}
        <div style={{ background: 'var(--wht)', border: '1px solid var(--cream3)', borderRadius: 'var(--radius-xl)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow-md)' }}>

          {/* Timeline */}
          <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
            {data.timeline.map((step, i) => {
              const st = STATE_STYLES[step.state] || STATE_STYLES.pending;
              const isLast = i === data.timeline.length - 1;
              return (
                <div key={step.status} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                  {/* Line */}
                  {!isLast && (
                    <div style={{
                      position: 'absolute', left: 19, top: 40, width: 2, height: 'calc(100% - 8px)',
                      background: step.state === 'done' ? '#2E7D32' : 'var(--cream3)',
                      zIndex: 0,
                    }} />
                  )}

                  {/* Dot */}
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                    background: st.bg, border: `2px solid ${st.border}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1.1rem', zIndex: 1, position: 'relative',
                    boxShadow: step.state === 'current' ? `0 0 0 4px ${st.border}33` : 'none',
                    transition: 'all .3s',
                  }}>
                    {step.icon}
                  </div>

                  {/* Content */}
                  <div style={{ paddingBottom: isLast ? 0 : '1.25rem', flex: 1, paddingTop: '.5rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '.9rem', color: step.state === 'pending' ? 'var(--muted)' : 'var(--dark)' }}>
                      {step.label}
                    </div>
                    <div style={{ fontSize: '.78rem', color: 'var(--muted)', marginTop: '2px' }}>
                      {step.description}
                    </div>
                    {step.state === 'current' && (
                      <div style={{ marginTop: '6px', fontSize: '.72rem', background: '#FFF3E0', color: 'var(--org)', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', fontWeight: 700 }}>
                        ● Current Status
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estimated Delivery */}
          <div style={{ background: '#e8f5e9', borderRadius: 'var(--radius-md)', padding: '.875rem', display: 'flex', alignItems: 'center', gap: '.625rem' }}>
            <span style={{ fontSize: '1.25rem' }}>🚚</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--grn)' }}>Estimated Delivery</div>
              <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{data.estimatedDelivery}</div>
            </div>
          </div>
        </div>

        {/* Order Details */}
        <div style={{ background: 'var(--wht)', border: '1px solid var(--cream3)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
          <h3 style={{ fontFamily: 'var(--font-head)', fontSize: '.95rem', marginBottom: '1rem' }}>Order Details</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Order ID</span>
              <span style={{ fontWeight: 700 }}>{data.orderNumber}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Total Paid</span>
              <span style={{ fontWeight: 700, color: 'var(--red)' }}>₹{data.finalAmount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Payment</span>
              <span style={{ fontWeight: 600, color: data.paymentStatus === 'PAID' ? 'var(--grn)' : 'var(--org)' }}>
                {data.paymentStatus}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Delivery Address</span>
              <span style={{ textAlign: 'right', maxWidth: '60%' }}>{data.deliveryAddress}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
