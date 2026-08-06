// src/components/common/ProductCard.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wished, setWished] = useState(false);
  const [adding, setAdding] = useState(false);

  const disc = product.mrpPrice
    ? Math.round((1 - product.price / product.mrpPrice) * 100)
    : 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    await addToCart(product.id, 1, product.name);
    setAdding(false);
  };

  const stars = Array.from({ length: 5 }, (_, i) =>
    i < Math.round(product.rating || 0) ? '★' : '☆'
  ).join('');

  return (
    <Link to={`/products/${product.id}`} className={styles.card}>
      {product.bestseller && <div className={styles.badge}>🔥 Bestseller</div>}
      {disc > 0 && <div className={styles.discBadge}>{disc}% OFF</div>}

      <button
        className={`${styles.wish} ${wished ? styles.wished : ''}`}
        onClick={e => { e.preventDefault(); setWished(v => !v); }}
        aria-label="Wishlist"
      >
        {wished ? '❤️' : '🤍'}
      </button>

    <div className={styles.imgWrap}>
  {product.imageUrl ? (
    <>
      <img
        src={product.imageUrl}
        alt={product.name}
        className={styles.img}
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />

      <div className={styles.placeholder} style={{ display: 'none' }}>
        {getCategoryEmoji(product.category)}
      </div>
    </>
  ) : (
    <div className={styles.placeholder}>
      {getCategoryEmoji(product.category)}
    </div>
  )}
</div>

      <div className={styles.body}>
        <div className={styles.cat}>{formatCategory(product.category)}</div>
        <div className={styles.name}>{product.name}</div>
        <div className={styles.weight}>{product.weight}</div>
        <div className={styles.ratingRow}>
          <span className={styles.stars}>{stars}</span>
          <span className={styles.ratingCount}>({product.reviewCount || 0})</span>
        </div>
        <div className={styles.priceRow}>
          <div>
            <span className={styles.price}>₹{product.price}</span>
            {product.mrpPrice && <span className={styles.mrp}>₹{product.mrpPrice}</span>}
          </div>
          <button
            className={styles.addBtn}
            onClick={handleAdd}
            disabled={adding || product.stockQuantity === 0}
          >
            {product.stockQuantity === 0 ? 'Sold Out' : adding ? '...' : '+ Cart'}
          </button>
        </div>
      </div>
    </Link>
  );
}

function getCategoryEmoji(cat) {
  const map = { VEG:'🥭', NON_VEG:'🐟', SPICY:'🌶️', GIFT_PACK:'🎁', ORGANIC:'🌿', CITRUS:'🍋' };
  return map[cat] || '🏺';
}
function formatCategory(cat) {
  const map = { VEG:'Veg Pickle', NON_VEG:'Non-Veg', SPICY:'Spicy', GIFT_PACK:'Gift Pack', ORGANIC:'Organic', CITRUS:'Citrus' };
  return map[cat] || cat;
}
