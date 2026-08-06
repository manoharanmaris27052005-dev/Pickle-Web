// src/pages/NotFoundPage.js
import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
      <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🏺</div>
      <h1 style={{ fontFamily: 'var(--font-head)', fontSize: '2rem', marginBottom: '.5rem' }}>
        Page Not Found
      </h1>
      <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
        Looks like this pickle jar is empty. Let's go back!
      </p>
      <Link to="/" className="btn btn-primary btn-lg">← Back to Home</Link>
    </div>
  );
}
