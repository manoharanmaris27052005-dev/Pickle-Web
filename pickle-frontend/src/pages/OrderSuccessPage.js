// src/pages/OrderSuccessPage.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './OrderSuccessPage.module.css';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order || {};

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.icon}>✅</div>
        <h1 className={styles.title}>Order Placed Successfully!</h1>
        <p className={styles.sub}>Thank you! Your pickles are being packed with love. 🥒</p>

        {order.orderNumber && (
          <div className={styles.orderIdBox}>Order ID: {order.orderNumber}</div>
        )}

        <div className={styles.steps}>
          {['✅ Confirmed','📦 Packing','🚚 Dispatch','🏠 Delivered'].map((s, i) => (
            <div key={i} className={`${styles.step} ${i === 0 ? styles.stepActive : ''}`}>
              <div className={styles.stepIcon}>{s.split(' ')[0]}</div>
              <div className={styles.stepLabel}>{s.split(' ')[1]}</div>
            </div>
          ))}
        </div>

        <div className={styles.details}>
          <div className={styles.dRow}>🚚 Estimated delivery: 3–5 business days</div>
          <div className={styles.dRow}>💰 Amount: ₹{order.finalAmount || '—'}</div>
          <div className={styles.dRow}>📍 {order.deliveryAddress || 'Your saved address'}</div>
        </div>

        <div className={styles.btns}>
          <Link to="/dashboard" className="btn btn-secondary">📦 Track Order</Link>
          <Link to="/products"  className="btn btn-primary">Continue Shopping →</Link>
        </div>
      </div>
    </div>
  );
}
