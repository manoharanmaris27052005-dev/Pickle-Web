// src/services/api.js
// ============================================================
//  AXIOS BASE CONFIG  —  connects React frontend to Spring Boot
// ============================================================

import axios from "axios";

const BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ── REQUEST INTERCEPTOR: attach JWT token ──
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── RESPONSE INTERCEPTOR: handle 401 globally ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("jwt_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

// ============================================================
//  AUTH APIs
// ============================================================
export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login:    (data) => api.post("/auth/login", data),
  getMe:    ()     => api.get("/auth/me"),
  updateProfile: (data) => api.put("/auth/profile", data),
};

// ============================================================
//  PRODUCT APIs
// ============================================================
export const productApi = {
  getAll: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  getBestsellers: () => api.get("/products/bestsellers"),
  getTopRated: (limit = 8) => api.get(`/products/top-rated?limit=${limit}`),
  search: (keyword, page = 0) =>
    api.get("/products", { params: { search: keyword, page } }),
  getByCategory: (category, page = 0) =>
    api.get("/products", { params: { category, page } }),

  // Admin
  create: (formData) =>
    api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, formData) =>
    api.put(`/products/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id) => api.delete(`/products/${id}`),
};

// ============================================================
//  CART APIs
// ============================================================
export const cartApi = {
  getCart:      ()                           => api.get("/cart"),
  addToCart:    (productId, quantity = 1)    => api.post("/cart", { productId, quantity }),
  updateQty:    (cartId, quantity)           => api.put(`/cart/${cartId}`, { quantity }),
  removeItem:   (cartId)                     => api.delete(`/cart/${cartId}`),
  clearCart:    ()                           => api.delete("/cart"),
};

// ============================================================
//  ORDER APIs
// ============================================================
export const orderApi = {
  placeOrder:  (data)      => api.post("/orders", data),
  getMyOrders: (page = 0)  => api.get(`/orders?page=${page}`),
  getById:     (id)        => api.get(`/orders/${id}`),
};

// ============================================================
//  PAYMENT APIs
// ============================================================
export const paymentApi = {
  verifyPayment: (data) => api.post("/payment/verify", data),
};

// ============================================================
//  ADMIN APIs
// ============================================================
export const adminApi = {
  getAnalytics: ()                     => api.get("/admin/analytics"),
  getAllOrders:  (page = 0)            => api.get(`/admin/orders?page=${page}`),
  updateStatus: (orderId, status)      => api.patch(`/admin/orders/${orderId}/status`, { status }),
  getAllUsers:   (page = 0)            => api.get(`/admin/users?page=${page}`),
  toggleBlock:  (userId)               => api.patch(`/admin/users/${userId}/block`),
};

// ============================================================
//  RAZORPAY CHECKOUT HELPER
// ============================================================
export const openRazorpay = (orderData, onSuccess, onFailure) => {
  const options = {
    key:         orderData.keyId,
    amount:      orderData.amount * 100,
    currency:    "INR",
    name:        "Homemade Pickle Store",
    description: `Order #${orderData.orderNumber}`,
    order_id:    orderData.razorpayOrderId,
    image:       "/logo.png",
    prefill: {
      name:  localStorage.getItem("user_name")  || "",
      email: localStorage.getItem("user_email") || "",
    },
    theme: { color: "#8B0000" },
    handler: async (response) => {
      try {
        const verify = await paymentApi.verifyPayment({
          razorpayOrderId:   response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
        onSuccess(verify.data);
      } catch {
        onFailure("Payment verification failed");
      }
    },
    modal: { ondismiss: () => onFailure("Payment cancelled") },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
};
