// src/services/api.js
import axios from 'axios';

const api = axios.create({
  // baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  baseURL: 'https://pickle-web-production.up.railway.app/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('jwt_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, err => Promise.reject(err));

// Handle 401 globally - auto logout
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── AUTH ──────────────────────────────────────
export const authApi = {
  register:      data => api.post('/auth/register', data),
  login:         data => api.post('/auth/login', data),
  getMe:         ()   => api.get('/auth/me'),
  updateProfile: data => api.put('/auth/profile', data),
};

// ── PRODUCTS ─────────────────────────────────
export const productApi = {
  getAll:       params => api.get('/products', { params }),
  getById:      id     => api.get(`/products/${id}`),
  getBestsellers: ()   => api.get('/products/bestsellers'),
  getTopRated:  limit  => api.get(`/products/top-rated?limit=${limit || 8}`),
  search:       (q, page=0) => api.get('/products', { params: { search: q, page } }),
  byCategory:   (cat, page=0) => api.get('/products', { params: { category: cat, page } }),
  // Admin
  create: fd => api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, fd) => api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: id => api.delete(`/products/${id}`),
};

// ── CART ─────────────────────────────────────
export const cartApi = {
  getCart:    ()             => api.get('/cart'),
  add:        (productId, quantity=1) => api.post('/cart', { productId, quantity }),
  update:     (cartId, quantity)      => api.put(`/cart/${cartId}`, { quantity }),
  remove:     cartId         => api.delete(`/cart/${cartId}`),
  clear:      ()             => api.delete('/cart'),
};

// ── ORDERS ───────────────────────────────────
export const orderApi = {
  place:    data   => api.post('/orders', data),
  getAll:   (page=0) => api.get(`/orders?page=${page}`),
  getById:  id     => api.get(`/orders/${id}`),
};

// ── PAYMENT ──────────────────────────────────
export const paymentApi = {
  verify: data => api.post('/payment/verify', data),
};

// ── ADMIN ────────────────────────────────────
export const adminApi = {
  analytics:    ()            => api.get('/admin/analytics'),
  orders:       (page=0)      => api.get(`/admin/orders?page=${page}`),
  updateStatus: (id, status)  => api.patch(`/admin/orders/${id}/status`, { status }),
  users:        (page=0)      => api.get(`/admin/users?page=${page}`),
  toggleBlock:  id            => api.patch(`/admin/users/${id}/block`),
};

// ── RAZORPAY HELPER ───────────────────────────
export const openRazorpay = (orderData, onSuccess, onFailure) => {
  const options = {
    key:      process.env.REACT_APP_RAZORPAY_KEY_ID,
    amount:   orderData.finalAmount * 100,
    currency: 'INR',
    name:     'Homemade Pickle Store',
    description: `Order ${orderData.orderNumber}`,
    order_id: orderData.razorpayOrderId,
    image:    '/logo192.png',
    prefill: {
      name:  localStorage.getItem('user_name')  || '',
      email: localStorage.getItem('user_email') || '',
    },
    theme: { color: '#8B0000' },
    handler: async response => {
      try {
        const res = await paymentApi.verify({
          razorpayOrderId:   response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
        onSuccess(res.data);
      } catch { onFailure('Payment verification failed'); }
    },
    modal: { ondismiss: () => onFailure('Payment cancelled') },
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
};
