// src/pages/CheckoutPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, openRazorpay } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import styles from './CheckoutPage.module.css';

const PAYMENT_METHODS = [
  { value: 'RAZORPAY',        label: 'UPI / GPay / PhonePe / Cards', icon: '📱', sub: 'Powered by Razorpay — all UPI & cards' },
  { value: 'CASH_ON_DELIVERY', label: 'Cash on Delivery',            icon: '💵', sub: 'Pay when your order arrives' },
];

export default function CheckoutPage() {
  const navigate  = useNavigate();
  const { cart, clearCart } = useCart();
  const { user }  = useAuth();
  const [address, setAddress] = useState(user?.address || '');
  const [payment, setPayment] = useState('RAZORPAY');
  const [placing, setPlacing] = useState(false);

  const subtotal = cart.items?.reduce((s, i) => s + i.unitPrice * i.quantity, 0) || 0;
  const delivery = subtotal >= 499 ? 0 : 49;
  const total    = subtotal + delivery + 30;

  const handlePlace = async () => {
    if (!address.trim()) { toast.error('Please enter delivery address'); return; }
    if (!cart.items?.length) { toast.error('Cart is empty'); return; }
    setPlacing(true);
    try {
      const res = await orderApi.place({ deliveryAddress: address, paymentMethod: payment, couponCode: null });
      const order = res.data;

      if (payment === 'CASH_ON_DELIVERY') {
        clearCart();
        navigate('/order-success', { state: { order } });
        return;
      }

      // Razorpay
      openRazorpay(
        order,
        (verified) => { clearCart(); navigate('/order-success', { state: { order: verified } }); },
        (err) => { toast.error(err); setPlacing(false); }
      );
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to place order');
    } finally { setPlacing(false); }
  };

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 className={styles.title}>Checkout</h1>
        <div className={styles.layout}>
          <div className={styles.left}>
            {/* Address */}
            <div className={styles.card}>
              <div className={styles.cardTitle}><span className={styles.stepDot}>1</span> Delivery Address</div>
              <textarea
                className="form-input"
                rows={3}
                placeholder="Enter your full delivery address with pincode..."
                value={address}
                onChange={e => setAddress(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Payment */}
            <div className={styles.card}>
              <div className={styles.cardTitle}><span className={styles.stepDot}>2</span> Payment Method</div>
              <div className={styles.payOpts}>
                {PAYMENT_METHODS.map(m => (
                  <div
                    key={m.value}
                    className={`${styles.payOpt} ${payment === m.value ? styles.payActive : ''}`}
                    onClick={() => setPayment(m.value)}
                  >
                    <input type="radio" readOnly checked={payment === m.value} style={{accentColor:'var(--red)'}} />
                    <span className={styles.payIcon}>{m.icon}</span>
                    <div>
                      <div className={styles.payLabel}>{m.label}</div>
                      <div className={styles.paySub}>{m.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className={styles.right}>
            <div className={styles.summary}>
              <h3 className={styles.sumTitle}>Order Summary</h3>
              {cart.items?.map(i => (
                <div key={i.cartId} className={styles.sumItem}>
                  <span>{i.productName} ×{i.quantity}</span>
                  <span>₹{(i.unitPrice * i.quantity).toFixed(2)}</span>
                </div>
              ))}
              <hr className={styles.div} />
              <div className={styles.sumRow}><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
              <div className={styles.sumRow} style={{color:'var(--grn)'}}><span>Delivery</span><span>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
              <div className={styles.sumRow}><span>Packaging</span><span>₹30</span></div>
              <hr className={styles.div} />
              <div className={`${styles.sumRow} ${styles.sumTotal}`}>
                <span>Total Payable</span>
                <span style={{color:'var(--red)'}}>₹{total.toFixed(2)}</span>
              </div>
              <button className="btn btn-primary w-full btn-lg mt-2" onClick={handlePlace} disabled={placing}>
                {placing ? 'Placing Order...' : `Place Order ₹${total.toFixed(2)} 🎉`}
              </button>
              <div className={styles.secNote}>🔒 100% secure · SSL encrypted</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
