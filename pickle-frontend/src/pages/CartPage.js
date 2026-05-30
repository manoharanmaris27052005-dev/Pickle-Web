// src/pages/CartPage.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import styles from './CartPage.module.css';

const COUPONS = { PICKLE20: 0.20, PICKLE10: 0.10, FIRST50: null };

export default function CartPage() {
  const { cart, updateQty, removeItem, clearCart, loading } = useCart();
  const navigate = useNavigate();
  const [coupon, setCoupon]   = useState('');
  const [applied, setApplied] = useState(null);
  const [couponErr, setCouponErr] = useState('');

  const subtotal = cart.items?.reduce((s, i) => s + i.unitPrice * i.quantity, 0) || 0;
  const delivery = subtotal >= 499 ? 0 : 49;
  const discount = applied === 'FIRST50' ? 50 : applied ? subtotal * COUPONS[applied] : 0;
  const total    = subtotal - discount + delivery + 30;

  const handleCoupon = () => {
    const code = coupon.toUpperCase().trim();
    if (COUPONS[code] !== undefined) {
      setApplied(code); setCouponErr('');
    } else {
      setCouponErr('Invalid coupon code'); setApplied(null);
    }
  };

  if (loading) return <div className="flex-center" style={{height:'60vh'}}><div className="spinner"/></div>;

  if (!cart.items?.length) return (
    <div className={styles.empty}>
      <div style={{fontSize:'5rem',marginBottom:'1rem'}}>🛒</div>
      <h2>Your cart is empty</h2>
      <p>Add some delicious pickles to get started!</p>
      <Link to="/products" className="btn btn-primary btn-lg mt-2">Shop Now →</Link>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 className={styles.title}>Shopping Cart</h1>
        <div className={styles.layout}>
          {/* Items */}
          <div className={styles.itemsCol}>
            <div className={styles.cartBox}>
              <div className={styles.cartHdr}>
                <span className={styles.cartHdrTitle}>🛒 Cart ({cart.items.length} items)</span>
                <button className={styles.clearBtn} onClick={clearCart}>Clear All</button>
              </div>

              {cart.items.map(item => (
                <div key={item.cartId} className={styles.cartItem}>
                  <div className={styles.ciImg}>
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.productName} style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:8}} />
                      : <span style={{fontSize:'2rem'}}>🫙</span>
                    }
                  </div>
                  <div className={styles.ciInfo}>
                    <div className={styles.ciName}>{item.productName}</div>
                    <div className={styles.ciSub}>₹{item.unitPrice} each</div>
                  </div>
                  <div className={styles.ciQty}>
                    <button className={styles.qb} onClick={() => updateQty(item.cartId, item.quantity - 1)}>−</button>
                    <span className={styles.qn}>{item.quantity}</span>
                    <button className={styles.qb} onClick={() => updateQty(item.cartId, item.quantity + 1)}>+</button>
                  </div>
                  <div className={styles.ciRight}>
                    <div className={styles.ciPrice}>₹{(item.unitPrice * item.quantity).toFixed(2)}</div>
                    <button className={styles.delBtn} onClick={() => removeItem(item.cartId)}>🗑️</button>
                  </div>
                </div>
              ))}

              {/* Coupon */}
              <div className={styles.couponRow}>
                <input
                  className="form-input"
                  placeholder="Coupon code (PICKLE20)"
                  value={coupon}
                  onChange={e => { setCoupon(e.target.value); setCouponErr(''); }}
                  style={{ flex: 1 }}
                />
                <button className="btn btn-primary" onClick={handleCoupon}>Apply</button>
              </div>
              {couponErr && <div style={{color:'var(--red)',fontSize:'.75rem',padding:'0 1rem .75rem'}}>{couponErr}</div>}
              {applied && <div style={{color:'var(--grn)',fontSize:'.75rem',padding:'0 1rem .75rem'}}>✅ Coupon {applied} applied!</div>}
            </div>
          </div>

          {/* Summary */}
          <div className={styles.summaryCol}>
            <div className={styles.summary}>
              <h3 className={styles.sumTitle}>Order Summary</h3>
              <div className={styles.sumRow}><span>Subtotal ({cart.items.length} items)</span><span>₹{subtotal.toFixed(2)}</span></div>
              {discount > 0 && <div className={`${styles.sumRow} ${styles.sumGreen}`}><span>Discount</span><span>-₹{discount.toFixed(2)}</span></div>}
              <div className={discount > 0 ? `${styles.sumRow} ${styles.sumGreen}` : styles.sumRow}>
                <span>Delivery</span><span>{delivery === 0 ? 'FREE 🎉' : `₹${delivery}`}</span>
              </div>
              <div className={styles.sumRow}><span>Packaging</span><span>₹30</span></div>
              <hr className={styles.sumDivider} />
              <div className={`${styles.sumRow} ${styles.sumTotal}`}><span>Total</span><span>₹{total.toFixed(2)}</span></div>
              {discount > 0 && <div className={styles.savings}>💰 You save ₹{discount.toFixed(2)} on this order!</div>}
              <div className={styles.delivEst}>🚚 Estimated delivery: 3–5 business days</div>
              <button className="btn btn-primary w-full btn-lg mt-2" onClick={() => navigate('/checkout')}>
                Proceed to Checkout →
              </button>
              <div className={styles.secNote}>🔒 SSL Secured · All payments encrypted</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
