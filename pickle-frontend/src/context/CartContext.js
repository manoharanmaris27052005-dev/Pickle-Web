// src/context/CartContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartApi } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart]       = useState({ items: [], itemCount: 0, subtotal: 0, deliveryCharge: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await cartApi.getCart();
      setCart(res.data);
    } catch { /* silently fail */ }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addToCart = useCallback(async (productId, quantity = 1, productName = '') => {
    try {
      const res = await cartApi.add(productId, quantity);
      setCart(res.data);
      toast.success(`✅ ${productName || 'Item'} added to cart!`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to add to cart');
    }
  }, []);

  const updateQty = useCallback(async (cartId, quantity) => {
    try {
      const res = await cartApi.update(cartId, quantity);
      setCart(res.data);
    } catch { toast.error('Failed to update quantity'); }
  }, []);

  const removeItem = useCallback(async (cartId) => {
    try {
      const res = await cartApi.remove(cartId);
      setCart(res.data);
      toast.success('Item removed');
    } catch { toast.error('Failed to remove item'); }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      await cartApi.clear();
      setCart({ items: [], itemCount: 0, subtotal: 0, deliveryCharge: 0 });
    } catch { /* ignore */ }
  }, []);

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, itemCount, addToCart, updateQty, removeItem, clearCart, refetch: fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
