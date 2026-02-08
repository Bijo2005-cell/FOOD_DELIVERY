import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api';

const Cart = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper: Get User ID
  const getUserId = () => {
    const userString = localStorage.getItem('user');
    if (!userString) return null;
    try {
      const user = JSON.parse(userString);
      return user._id || user.id;
    } catch (e) {
      return null;
    }
  };
  const userId = getUserId();

  useEffect(() => {
    if (!userId) {
      toast.error("Please login to view your cart");
      navigate('/login');
      return;
    }
    loadCart();
  }, [userId]);

  const loadCart = async () => {
    try {
      // Use api service which automatically attaches token
      const response = await api.get('/cart');
      const data = response.data; // axios returns data in .data

      const formattedItems = data.items.map(item => ({
        id: item.foodId,
        name: item.title,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        isVeg: item.isVeg
      }));

      setCartItems(formattedItems);
      setLoading(false);
    } catch (error) {
      console.error("Error loading cart:", error);
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, change) => {
    const action = change > 0 ? 'increment' : 'decrement';
    const originalItems = [...cartItems];

    // Optimistic Update
    const optimisticItems = cartItems.map(item => {
      if (item.id === itemId) return { ...item, quantity: Math.max(0, item.quantity + change) };
      return item;
    }).filter(item => item.quantity > 0);
    setCartItems(optimisticItems);

    try {
      await api.put('/cart/update', { foodId: itemId, action });
    } catch (error) {
      setCartItems(originalItems);
      toast.error("Failed to update quantity");
    }
  };

  const removeItem = async (itemId) => {
    const originalItems = [...cartItems];
    setCartItems(cartItems.filter(item => item.id !== itemId));

    try {
      await api.delete('/cart/remove', { data: { foodId: itemId } }); // Axios DELETE body syntax
      toast.success('Item removed');
      loadCart();
    } catch (error) {
      setCartItems(originalItems);
      toast.error("Server error");
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 0 ? 40 : 0;
  const tax = subtotal * 0.05;
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    navigate('/checkout');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Cart...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/menu')}>
            <div className="bg-orange-600 p-2 rounded-lg group-hover:bg-orange-700 transition-colors">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 tracking-tight">Daiz <span className="text-orange-600">Delivery</span></h1>
          </div>
        </div>
      </header>

      <div className="flex-grow pt-8 pb-16">
        <div className="container mx-auto px-4">
          <Button variant="ghost" onClick={() => navigate('/menu')} className="mb-6 text-muted-foreground hover:text-orange-600 pl-0 hover:bg-transparent">
            <ArrowLeft className="w-4 h-4 mr-2" /> Continue Shopping
          </Button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-3 mb-8">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">Your Cart</h1>
                <p className="text-muted-foreground">{cartItems.length} items from Kerala's finest</p>
              </div>
            </div>

            {cartItems.length > 0 ? (
              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                  <Card className="border-gray-100 shadow-sm bg-white">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold text-gray-800">Order Items</h2></div>
                      <div className="space-y-4">
                        {cartItems.map((item) => (
                          <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex gap-4 p-4 rounded-xl border border-gray-100 bg-white hover:border-orange-200 transition-colors">
                            <img src={item.image} alt={item.name} className="w-24 h-24 rounded-lg object-cover" />
                            <div className="flex-grow">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <h3 className="font-bold text-gray-900">{item.name}</h3>
                                  <Badge variant="outline" className={`mt-1 ${item.isVeg ? 'border-green-600 text-green-600 bg-green-50' : 'border-red-600 text-red-600 bg-red-50'}`}>{item.isVeg ? 'Veg' : 'Non-Veg'}</Badge>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></Button>
                              </div>
                              <p className="text-xl font-bold text-gray-900 mb-3">₹{item.price}</p>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 bg-gray-50 rounded-lg p-1 border border-gray-200">
                                  <Button size="sm" variant="ghost" onClick={() => updateQuantity(item.id, -1)} className="h-8 w-8 p-0 hover:bg-white rounded-md shadow-sm"><Minus className="w-4 h-4" /></Button>
                                  <span className="w-8 text-center font-semibold text-gray-700">{item.quantity}</span>
                                  <Button size="sm" variant="ghost" onClick={() => updateQuantity(item.id, 1)} className="h-8 w-8 p-0 hover:bg-white rounded-md shadow-sm"><Plus className="w-4 h-4" /></Button>
                                </div>
                                <span className="text-gray-500 text-sm">Total: ₹{item.price * item.quantity}</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="lg:col-span-1">
                  <Card className="sticky top-24 border-gray-100 shadow-lg bg-white/50 backdrop-blur-sm">
                    <CardContent className="p-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
                      <div className="space-y-4 mb-6">
                        <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-gray-500">Delivery Fee</span><span className="font-semibold text-gray-900">₹{deliveryFee.toFixed(2)}</span></div>
                        <div className="flex justify-between text-sm"><span className="text-gray-500">GST (5%)</span><span className="font-semibold text-gray-900">₹{tax.toFixed(2)}</span></div>
                        <Separator className="bg-gray-200" /><div className="flex justify-between text-lg"><span className="font-bold text-gray-900">Total</span><span className="font-bold text-orange-600">₹{total.toFixed(2)}</span></div>
                      </div>
                      <Button onClick={handleCheckout} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg font-semibold rounded-xl shadow-lg transition-all duration-300"><ShoppingBag className="w-5 h-5 mr-2" /> Proceed to Checkout</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <Card className="max-w-2xl mx-auto border-none shadow-none bg-transparent">
                <CardContent className="p-16 text-center">
                  <div className="w-32 h-32 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6"><ShoppingBag className="w-16 h-16 text-orange-200" /></div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">Your cart is empty</h2>
                  <Button onClick={() => navigate('/menu')} className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-6 rounded-xl text-lg">Browse Menu</Button>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
export default Cart;