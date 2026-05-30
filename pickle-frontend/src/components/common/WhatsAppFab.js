// src/components/common/WhatsAppFab.js
import React from 'react';
import styles from './WhatsAppFab.module.css';

export default function WhatsAppFab() {
  const msg = encodeURIComponent('Hi! I want to order pickles from Homemade Pickle Store 🥒');
  return (
    <a
      href={`https://wa.me/919876543210?text=${msg}`}
      target="_blank" rel="noreferrer"
      className={styles.fab}
      aria-label="Order on WhatsApp"
    >
      <span className={styles.icon}>💬</span>
      <span className={styles.tooltip}>Order on WhatsApp</span>
    </a>
  );
}


// src/components/common/LoadingSpinner.js — inline below
