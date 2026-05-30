// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import WhatsAppFab from './components/common/WhatsAppFab';

// Pages
import HomePage       from './pages/HomePage';
import ProductsPage   from './pages/ProductsPage';
import ProductDetail  from './pages/ProductDetailPage';
import CartPage       from './pages/CartPage';
import CheckoutPage   from './pages/CheckoutPage';
import OrderSuccess   from './pages/OrderSuccessPage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import UserDashboard  from './pages/UserDashboardPage';
import AdminDashboard from './pages/AdminDashboardPage';
import NotFound       from './pages/NotFoundPage';

// Protected route wrapper
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex-center" style={{height:'60vh'}}><div className="spinner"/></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

function AppLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"               element={<HomePage />} />
          <Route path="/products"       element={<ProductsPage />} />
          <Route path="/products/:id"   element={<ProductDetail />} />
          <Route path="/login"          element={<LoginPage />} />
          <Route path="/register"       element={<RegisterPage />} />
          <Route path="/cart"           element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/checkout"       element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/order-success"  element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
          <Route path="/dashboard/*"    element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/admin/*"        element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="*"              element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <AppLayout />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 2500,
              style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px' }
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
