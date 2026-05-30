// src/pages/HomePage.js
import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productApi } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import styles from './HomePage.module.css';

export default function HomePage() {
  const navigate = useNavigate();
  const [bestsellers, setBestsellers] = useState([]);
  const [featured, setFeatured]       = useState([]);
  const [loading, setLoading]         = useState(true);

  const load = useCallback(async () => {
    try {
      const [bRes, fRes] = await Promise.all([
        productApi.getBestsellers(),
        productApi.getAll({ page: 0, size: 8, sortBy: 'popular' }),
      ]);
      setBestsellers(bRes.data || []);
      setFeatured(fRes.data?.content || fRes.data || []);
    } catch { /* show skeleton */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className={styles.home}>
      {/* ── MARQUEE ── */}
      <div className={styles.marquee}>
        <div className={styles.mtrack}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className={styles.mitem}>{item}</span>
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroContent}>
            <div className={styles.heroBadge}>🌶️ Free Delivery Above ₹499</div>
            <h1 className={styles.heroTitle}>
              Taste of<br />
              <em>Grandma's</em><br />
              Kitchen
            </h1>
            <p className={styles.heroDesc}>
              Homemade Traditional Pickles — Crafted with love, authentic spices
              &amp; generations of secret recipes from Tamil Nadu. No preservatives, ever.
            </p>
            <div className={styles.heroBtns}>
              <button className="btn btn-primary btn-lg" onClick={() => navigate('/products')}>
                Shop Now →
              </button>
              <Link to="/products?category=GIFT_PACK" className="btn btn-secondary btn-lg">
                🎁 Gift Packs
              </Link>
            </div>
            <div className={styles.heroStats}>
              {STATS.map(s => (
                <div key={s.label} className={styles.stat}>
                  <div className={styles.statNum}>{s.num}</div>
                  <div className={styles.statLbl}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className={styles.heroVisual}>
            <div className={styles.heroJar}>🫙</div>
            <div className={styles.heroOrbs}>
              <span className={styles.orb1}>🌶️</span>
              <span className={styles.orb2}>🥭</span>
              <span className={styles.orb3}>🧄</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST BAR ── */}
      <div className={styles.trustBar}>
        {TRUST.map(t => (
          <div key={t.label} className={styles.trustItem}>
            <span className={styles.trustIcon}>{t.icon}</span>
            <div>
              <div className={styles.trustTitle}>{t.label}</div>
              <div className={styles.trustSub}>{t.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── CATEGORIES ── */}
      <section className={`${styles.categoriesSec} section`}>
        <div className="container">
          <div className={`text-center ${styles.secHead}`}>
            <div className="sec-eyebrow">Browse by Type</div>
            <h2 className="sec-title">Shop by <em>Category</em></h2>
          </div>
          <div className={styles.catsGrid}>
            {CATEGORIES.map(c => (
              <Link key={c.cat} to={`/products?category=${c.cat}`} className={styles.catCard}>
                <div className={styles.catIcon}>{c.icon}</div>
                <div className={styles.catName}>{c.name}</div>
                <div className={styles.catCount}>{c.count}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── BESTSELLERS ── */}
      <section className="section" style={{ background: 'var(--cream2)' }}>
        <div className="container">
          <div className={`text-center ${styles.secHead}`}>
            <div className="sec-eyebrow">🔥 Hot Sellers</div>
            <h2 className="sec-title">Our Best <em>Pickles</em></h2>
            <p className="sec-sub">Handcrafted in small batches — traditional recipes, no preservatives</p>
          </div>
          {loading ? (
            <div className={styles.skeletonGrid}>
              {[...Array(4)].map((_, i) => <div key={i} className={`skeleton ${styles.skCard}`} />)}
            </div>
          ) : (
            <div className={styles.prodsGrid}>
              {(bestsellers.length ? bestsellers : featured).slice(0, 8).map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          <div className="text-center mt-3">
            <Link to="/products" className="btn btn-secondary btn-lg">View All Products →</Link>
          </div>
        </div>
      </section>

      {/* ── OFFER BANNER ── */}
      <div className="container" style={{ padding: '0 1.5rem' }}>
        <div className={styles.offerBanner}>
          <div className={styles.offerText}>
            <h3>First Order — Flat 20% Off! 🎉</h3>
            <p>Use code at checkout on orders above ₹299</p>
          </div>
          <div className={styles.couponBox}>PICKLE20</div>
          <div className={styles.offerDeco}>🥒</div>
        </div>
      </div>

      {/* ── ABOUT ── */}
      <section className="section">
        <div className="container">
          <div className={styles.aboutGrid}>
            <div className={styles.aboutVisual}>
              <div className={styles.aboutEmoji}>🫙</div>
              <div className={styles.aboutEmoji2}>🌶️</div>
              <div className={styles.aboutEmoji3}>🥭</div>
            </div>
            <div className={styles.aboutContent}>
              <div className="sec-eyebrow">Our Story</div>
              <h2 className="sec-title">Made with <em>Love</em> &amp;<br />Generations of Tradition</h2>
              <p className={styles.aboutText}>
                Every jar we send is made exactly how our grandmothers used to make it —
                sun-dried spices, cold-pressed sesame oil, hand-pounded masala.
                No shortcuts. No preservatives. Just pure, authentic Tamil Nadu flavors
                that take you home.
              </p>
              <div className={styles.features}>
                {FEATURES.map(f => (
                  <div key={f.text} className={styles.feature}>
                    <div className={styles.featureIcon}>{f.icon}</div>
                    <div className={styles.featureText}>{f.text}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── REVIEWS ── */}
      <section className={`section ${styles.reviewsSec}`}>
        <div className="container">
          <div className={`text-center ${styles.secHead}`}>
            <div className="sec-eyebrow">💬 Real Reviews</div>
            <h2 className="sec-title" style={{ color: '#fff' }}>What Customers <em>Say</em></h2>
          </div>
          <div className={styles.reviewsGrid}>
            {REVIEWS.map((r, i) => (
              <div key={i} className={styles.reviewCard}>
                <div className={styles.reviewStars}>★★★★★</div>
                <p className={styles.reviewText}>"{r.text}"</p>
                <div className={styles.reviewer}>
                  <div className={styles.reviewerAvatar}>{r.name[0]}</div>
                  <div>
                    <div className={styles.reviewerName}>{r.name}</div>
                    <div className={styles.reviewerCity}>{r.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section">
        <div className="container" style={{ maxWidth: 720 }}>
          <div className={`text-center ${styles.secHead}`}>
            <div className="sec-eyebrow">FAQ</div>
            <h2 className="sec-title">Common <em>Questions</em></h2>
          </div>
          {FAQS.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
        </div>
      </section>
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      background: 'var(--wht)', borderRadius: 'var(--radius-md)',
      border: '1px solid var(--cream3)', marginBottom: '.75rem', overflow: 'hidden'
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%', padding: '1rem 1.25rem', background: 'none', border: 'none',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          cursor: 'pointer', fontFamily: 'var(--font-head)', fontWeight: 700,
          fontSize: '.95rem', color: 'var(--dark)', textAlign: 'left'
        }}
      >
        {q}
        <span style={{ color: 'var(--org)', fontSize: '1.2rem', flexShrink: 0 }}>{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div style={{ padding: '0 1.25rem 1rem', fontSize: '.875rem', color: 'var(--muted)', lineHeight: 1.7 }}>
          {a}
        </div>
      )}
    </div>
  );
}

// ── STATIC DATA ──────────────────────────────
const MARQUEE_ITEMS = [
  '🌶️ Mango Pickle','🧄 Garlic Sesame','🍋 Lemon Chilli','🥩 Chicken Pickle',
  '🐟 Fish Pickle','🌿 Curry Leaf','🫑 Green Chilli','🎁 Gift Packs','🥒 Gongura',
];
const STATS = [
  { num: '50K+', label: 'Happy Customers' },
  { num: '25+',  label: 'Varieties' },
  { num: '4.9★', label: 'Avg Rating' },
  { num: '100%', label: 'Natural' },
];
const TRUST = [
  { icon: '🚚', label: 'Free Delivery',      sub: 'On orders above ₹499' },
  { icon: '🌿', label: 'No Preservatives',   sub: '100% natural ingredients' },
  { icon: '🥇', label: 'FSSAI Certified',    sub: 'Safe & hygienic' },
  { icon: '🏡', label: 'Homemade Batches',   sub: 'Fresh every week' },
  { icon: '🔒', label: 'Secure Payments',    sub: 'Razorpay encrypted' },
];
const CATEGORIES = [
  { icon: '🥭', name: 'Veg Pickles',    cat: 'VEG',       count: '12 varieties' },
  { icon: '🐟', name: 'Non-Veg',        cat: 'NON_VEG',   count: '8 varieties' },
  { icon: '🍋', name: 'Citrus Special', cat: 'CITRUS',     count: '5 varieties' },
  { icon: '🌶️', name: 'Extra Spicy',   cat: 'SPICY',      count: '7 varieties' },
  { icon: '🎁', name: 'Gift Packs',     cat: 'GIFT_PACK',  count: '4 bundles' },
  { icon: '🌿', name: 'Organic Range',  cat: 'ORGANIC',    count: '6 varieties' },
];
const FEATURES = [
  { icon: '🌿', text: '100% Natural — No preservatives or artificial flavors' },
  { icon: '🏡', text: 'Small Batches — Freshly made every week' },
  { icon: '🚚', text: 'Pan-India Delivery — 3–5 days, eco packaging' },
  { icon: '🥇', text: 'FSSAI Certified — Safe & hygienically prepared' },
];
const REVIEWS = [
  { name: 'Priya Kumar',  city: 'Chennai, TN',     text: 'The mango pickle reminded me exactly of my grandma\'s recipe in Madurai. Ordered 5 jars already!' },
  { name: 'Rajan V.',     city: 'Coimbatore, TN',  text: 'Garlic pickle is absolutely divine. The sesame oil fragrance is heavenly. Arrived perfectly intact.' },
  { name: 'Sakthi M.',    city: 'Bengaluru, KA',   text: 'Ordered the gift pack for my parents. They were so happy! The gongura is out of this world!' },
];
const FAQS = [
  { q: 'How long do the pickles stay fresh?', a: 'All our pickles have a shelf life of 6–12 months when stored in a cool, dry place. Refrigerate after opening for best flavor.' },
  { q: 'Are there any preservatives?',        a: 'Absolutely not! We use only natural ingredients — sesame oil, mustard, salt, and hand-ground spices. No chemicals, ever.' },
  { q: 'Do you ship across India?',           a: 'Yes! We deliver pan-India via speed post and courier. Delivery takes 3–5 business days. Free shipping on orders above ₹499.' },
  { q: 'Can I return or exchange?',           a: 'If you receive a damaged or wrong product, contact us within 48 hours. We\'ll replace it or issue a full refund, no questions asked.' },
];
