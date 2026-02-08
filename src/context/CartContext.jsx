// src/context/CartContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  // Load initial cart from localStorage if available (Optional, good for UX)
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState(null);
  const [showCart, setShowCart] = useState(false);

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addItem = (item, restId, restName) => {
    // Check if the item belongs to the current restaurant
    if (restaurantId && restaurantId !== restId) {
      const confirmClear = window.confirm('You can only order from one restaurant at a time. Clear current cart to add this item?');
      if (confirmClear) {
        clearCart();
        // We proceed to add the new item after clearing (logic below needs to run clean)
        setRestaurantId(restId);
        setRestaurantName(restName);
        setCart([{
            menuItemId: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
        }]);
      }
      return;
    }

    if (!restaurantId) {
      setRestaurantId(restId);
      setRestaurantName(restName);
    }

    setCart(currentCart => {
      const existingItem = currentCart.find(i => i.menuItemId === item._id);

      if (existingItem) {
        return currentCart.map(i =>
          i.menuItemId === item._id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      } else {
        return [
          ...currentCart,
          {
            menuItemId: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
          },
        ];
      }
    });
    
    // Automatically open cart when adding an item (Optional UX improvement)
    setShowCart(true);
  };

  const removeItem = (menuItemId) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(i => i.menuItemId === menuItemId);
      
      if (!existingItem) return currentCart;

      if (existingItem.quantity === 1) {
        const newCart = currentCart.filter(i => i.menuItemId !== menuItemId);
        if (newCart.length === 0) {
            setRestaurantId(null);
            setRestaurantName(null);
        }
        return newCart;
      } else {
        return currentCart.map(i =>
          i.menuItemId === menuItemId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        );
      }
    });
  };

  const clearCart = () => {
    setCart([]);
    setRestaurantId(null);
    setRestaurantName(null);
    localStorage.removeItem('cart');
  };

  const openCart = () => setShowCart(true);
  const closeCart = () => setShowCart(false);
  const toggleCart = () => setShowCart(prev => !prev);

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const value = {
    cart,
    total,
    restaurantId,
    restaurantName,
    addItem,
    removeItem,
    clearCart,
    showCart,
    openCart,
    closeCart,
    toggleCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};