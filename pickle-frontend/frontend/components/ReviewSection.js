// ============================================================
// FILE: src/components/products/ReviewSection.js
// ADD this to ProductDetailPage below the product info
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const STAR_LABELS = ['', 'Terrible', 'Bad', 'Okay', 'Good', 'Excellent'];

export default function ReviewSection({ productId }) {
  const { user } = useAuth();
  const [reviews, setReviews]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [rating, setRating]       = useState(0);
  const [hover, setHover]         = useState(0);
  const [comment, setComment]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/reviews/${productId}`);
      setReviews(res.data || []);
    } catch { setReviews([]); }
    finally { setLoading(false); }
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const ratingDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: reviews.length
      ? Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100)
      : 0,
  }));

  const handleSubmit = async () => {
    if (!user)   { toast.error('Please sign in to review'); return; }
    if (!rating) { toast.error('Please select a rating'); return; }
    if (comment.trim().length < 10) { toast.error('Review must be at least 10 characters'); return; }
    setSubmitting(true);
    try {
      await api.post(`/reviews/${productId}`, { rating, comment });
      toast.success('Review submitted! Thank you 🎉');
      setShowForm(false); setRating(0); setComment('');
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to submit review');
    } finally { setSubmitting(false); }
  };

  return (
    <div style={{ marginTop: '3rem' }}>
      <div style={{ borderTop: '1px solid var(--cream3)', paddingTop: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontFamily: 'var(--font-head)', fontSize: '1.3rem' }}>
            Customer Reviews ({reviews.length})
          </h3>
          {user && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowForm(v => !v)}
            >
              {showForm ? 'Cancel' : '✍️ Write a Review'}
            </button>
          )}
        </div>

        {/* Summary */}
        {reviews.length > 0 && (
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', flexWrap: 'wrap', background: 'var(--cream2)', borderRadius: 'var(--radius-lg)', padding: '1.25rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', fontFamily: 'var(--font-head)', fontWeight: 900, color: 'var(--dark)', lineHeight: 1 }}>{avgRating}</div>
              <div style={{ color: 'var(--yel)', fontSize: '1.2rem', letterSpacing: '3px', margin: '4px 0' }}>
                {'★'.repeat(Math.round(avgRating))}{'☆'.repeat(5 - Math.round(avgRating))}
              </div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{reviews.length} reviews</div>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              {ratingDist.map(d => (
                <div key={d.star} style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '.3rem' }}>
                  <span style={{ fontSize: '.75rem', color: 'var(--muted)', width: 14 }}>{d.star}</span>
                  <span style={{ color: 'var(--yel)', fontSize: '.7rem' }}>★</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--cream3)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ width: `${d.pct}%`, height: '100%', background: 'var(--yel)', borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: '.72rem', color: 'var(--muted)', width: 28 }}>{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Form */}
        {showForm && (
          <div style={{ background: 'var(--wht)', border: '1px solid var(--cream3)', borderRadius: 'var(--radius-lg)', padding: '1.25rem', marginBottom: '1.5rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Your Rating *</label>
              <div style={{ display: 'flex', gap: '.25rem', marginTop: '.35rem' }}>
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHover(s)}
                    onMouseLeave={() => setHover(0)}
                    style={{
                      fontSize: '1.75rem', background: 'none', border: 'none', cursor: 'pointer',
                      color: s <= (hover || rating) ? 'var(--yel)' : 'var(--cream3)',
                      transition: '.15s',
                    }}
                  >★</button>
                ))}
                {(hover || rating) > 0 && (
                  <span style={{ fontSize: '.82rem', color: 'var(--muted)', alignSelf: 'center', marginLeft: '.25rem' }}>
                    {STAR_LABELS[hover || rating]}
                  </span>
                )}
              </div>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Your Review *</label>
              <textarea
                className="form-input"
                rows={4}
                placeholder="Share your experience with this pickle — taste, texture, packaging..."
                value={comment}
                onChange={e => setComment(e.target.value)}
                style={{ resize: 'vertical', marginTop: '.35rem' }}
              />
              <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: '3px' }}>
                {comment.length}/500 characters (min 10)
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review ⭐'}
            </button>
          </div>
        )}

        {/* Review List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 12 }} />)}
          </div>
        ) : reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>⭐</div>
            <p>No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.875rem' }}>
            {reviews.map(r => (
              <div key={r.id} style={{ background: 'var(--wht)', border: '1px solid var(--cream3)', borderRadius: 'var(--radius-md)', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--org)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '.82rem' }}>
                      {r.userName?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '.82rem' }}>{r.userName}</div>
                      <div style={{ fontSize: '.68rem', color: 'var(--muted)' }}>{new Date(r.createdAt).toLocaleDateString('en-IN')}</div>
                    </div>
                  </div>
                  <div style={{ color: 'var(--yel)', fontSize: '.9rem', letterSpacing: '2px' }}>
                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                  </div>
                </div>
                <p style={{ fontSize: '.875rem', color: 'var(--muted)', lineHeight: 1.65, fontStyle: 'italic' }}>"{r.comment}"</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
