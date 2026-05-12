import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (goods) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === goods.id);
      if (existing) {
        return prev.map(i => i.id === goods.id ? { ...i, num: i.num + 1 } : i);
      }
      return [...prev, { ...goods, num: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const updateNum = (id, num) => {
    if (num < 1) { removeFromCart(id); return; }
    setCart(prev => prev.map(i => i.id === id ? { ...i, num } : i));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, i) => sum + i.price * i.num, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateNum, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
