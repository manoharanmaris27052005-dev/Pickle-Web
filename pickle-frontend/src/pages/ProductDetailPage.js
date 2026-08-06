// src/pages/ProductDetailPage.js
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productApi } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import styles from './ProductDetailPage.module.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty]         = useState(1);
  const [adding, setAdding]   = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await productApi.getById(id);
      setProduct(res.data);
    } catch { navigate('/products'); }
    finally { setLoading(false); }
  }, [id, navigate]);

  useEffect(() => { load(); }, [load]);

  const handleAddCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    await addToCart(product.id, qty, product.name);
    setAdding(false);
  };

  const handleBuyNow = async () => {
    if (!user) { navigate('/login'); return; }
    await addToCart(product.id, qty, product.name);
    navigate('/checkout');
  };

  if (loading) return <div className="flex-center" style={{height:'60vh'}}><div className="spinner"/></div>;
  if (!product) return null;

  const disc = product.mrpPrice ? Math.round((1 - product.price / product.mrpPrice) * 100) : 0;

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.breadcrumb}>
          <span onClick={() => navigate('/')} className={styles.bLink}>Home</span> ›
          <span onClick={() => navigate('/products')} className={styles.bLink}> Products</span> ›
          <span> {product.name}</span>
        </div>

        <div className={styles.layout}>
          {/* Image */}
          <div className={styles.imageSection}>
            <div className={styles.mainImg}>
              {disc > 0 && <div className={styles.discBadge}>{disc}% OFF</div>}
              {product.imageUrl
                ? <img src={product.imageUrl} alt={product.name} className={styles.img} />
                : <div className={styles.imgPlaceholder}>{getCategoryEmoji(product.category)}</div>
              }
            </div>
          </div>

          {/* Info */}
          <div className={styles.infoSection}>
            <div className={styles.cat}>{product.category}</div>
            <h1 className={styles.name}>{product.name}</h1>

            <div className={styles.ratingRow}>
              <span className={styles.stars}>{'★'.repeat(Math.round(product.rating || 0))}{'☆'.repeat(5 - Math.round(product.rating || 0))}</span>
              <span className={styles.ratingNum}>{product.rating?.toFixed(1)}</span>
              <span className={styles.ratingCount}>({product.reviewCount} reviews)</span>
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>₹{product.price}</span>
              {product.mrpPrice && <span className={styles.mrp}>₹{product.mrpPrice}</span>}
              {disc > 0 && <span className={styles.discTag}>{disc}% OFF</span>}
            </div>

            <div className={styles.tags}>
              <span className="badge badge-green">✅ No Preservatives</span>
              <span className="badge badge-green">🌿 Natural</span>
              <span className="badge badge-orange">🏡 Homemade</span>
              {product.weight && <span className="badge badge-blue">⚖️ {product.weight}</span>}
            </div>

            <div className={styles.stock}>
              {product.stockQuantity > 0
                ? <span className={styles.inStock}>✅ In Stock ({product.stockQuantity} left)</span>
                : <span className={styles.outStock}>❌ Out of Stock</span>
              }
            </div>

            <div className={styles.qtyRow}>
              <span className={styles.qtyLabel}>Quantity:</span>
              <div className={styles.qtyCtrl}>
                <button className={styles.qBtn} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                <span className={styles.qNum}>{qty}</span>
                <button className={styles.qBtn} onClick={() => setQty(q => Math.min(product.stockQuantity, q + 1))}>+</button>
              </div>
            </div>

            <div className={styles.btnRow}>
              <button className="btn btn-secondary btn-lg w-full" onClick={handleAddCart} disabled={adding || product.stockQuantity === 0}>
                {adding ? 'Adding...' : '🛒 Add to Cart'}
              </button>
              <button className="btn btn-primary btn-lg w-full" onClick={handleBuyNow} disabled={product.stockQuantity === 0}>
                ⚡ Buy Now
              </button>
            </div>

            <div className={styles.deliveryInfo}>
              <div className={styles.dRow}><span>🚚</span> Free delivery on orders above ₹499</div>
              <div className={styles.dRow}><span>📦</span> Delivered in 3–5 business days pan-India</div>
              <div className={styles.dRow}><span>♻️</span> Eco-friendly glass jar packaging</div>
            </div>

            {product.description && (
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Description</div>
                <p className={styles.sectionText}>{product.description}</p>
              </div>
            )}

            {product.ingredients && (
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Ingredients</div>
                <p className={styles.sectionText}>{product.ingredients}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getCategoryEmoji(cat) {
  const m = { VEG:'🥭', NON_VEG:'🐟', SPICY:'🌶️', GIFT_PACK:'🎁', ORGANIC:'🌿', CITRUS:'🍋' };
  return m[cat] || '🏺';
}
