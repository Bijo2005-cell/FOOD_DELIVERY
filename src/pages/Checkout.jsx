import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { MapPin, CreditCard, Wallet, ArrowLeft, CheckCircle, Utensils, Printer, Home, Loader2 } from 'lucide-react'; // Added Loader2
import { toast } from 'sonner';
import api from '@/services/api';

// --- Styles for Printing ---
const printStyles = `
  @media print {
    .no-print { display: none !important; }
    .print-only { display: block !important; }
    body { background-color: white; }
    .print-container { box-shadow: none; border: none; }
  }
`;

const Checkout = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // FIX: New state to disable button during API call
  const [isProcessing, setIsProcessing] = useState(false);

  const [address, setAddress] = useState({
    street: '',
    city: 'Kochi',
    state: 'Kerala',
    pincode: ''
  });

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

  // Fetch Cart from Database
  useEffect(() => {
    const fetchCartFromDB = async () => {
      // Use api service
      try {
        const response = await api.get('/cart');
        const data = response.data;

        // Safety check for empty cart structure
        if (!data || !data.items) {
          setCartItems([]);
          setLoading(false);
          return;
        }

        const formattedItems = data.items.map(item => ({
          foodId: item.foodId._id || item.foodId, // Handle populated or unpopulated IDs
          name: item.title || (item.foodId ? item.foodId.title : 'Item'),
          price: item.price,
          quantity: item.quantity,
          image: item.image || (item.foodId ? item.foodId.imageUrl : '')
        }));

        setCartItems(formattedItems);

        if (formattedItems.length === 0 && !isOrderPlaced) {
          toast.error("Your cart is empty");
          navigate('/menu');
        }
      } catch (error) {
        console.error("Cart Load Error:", error);
        setCartItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCartFromDB();
  }, [navigate, isOrderPlaced]);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = 40;
  const platformFee = 10;
  const tax = subtotal * 0.05;
  const total = subtotal + deliveryFee + tax + platformFee;

  // --- Send Order to Database ---
  const handlePlaceOrder = async () => {
    const userId = getUserId();

    if (!address.street || !address.pincode) {
      toast.error('Please fill in your delivery address');
      return;
    }

    // FIX: Disable button immediately
    setIsProcessing(true);

    try {
      // Use api service
      const response = await api.post('/orders', {
        userId: userId, // Backend uses token, but keeping for compatibility if schema needs it
        address: address,
        paymentMethod: paymentMethod
      });

      const data = response.data; // Axios returns data in .data

      if (response.status === 201 || response.status === 200) {
        setOrderId(data.orderId || data.order._id);
        setOrderTotal(data.order.totalAmount);

        setCartItems([]);

        setIsOrderPlaced(true);
        window.scrollTo(0, 0);
        toast.success("Order placed successfully!");
      } else {
        toast.error(data.message || "Failed to place order");
        // Re-enable button only if it failed
        setIsProcessing(false);
      }

    } catch (error) {
      console.error("Checkout Error:", error);
      toast.error("Something went wrong. Please try again.");
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // --- RENDER: THANK YOU / BILL VIEW ---
  if (isOrderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <style>{printStyles}</style>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-8 no-print">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-serif font-bold text-gray-900">Thank You!</h1>
            <p className="text-gray-500 mt-2">Your order has been placed successfully.</p>
          </div>

          <Card className="print-container bg-white shadow-xl border-gray-100 overflow-hidden">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-8 border-b border-gray-100 pb-6">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-orange-600 flex items-center gap-2">
                    <Utensils className="w-5 h-5" /> Daiz Delivery
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">Authentic Cuisine Delivery</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-bold text-gray-900 text-sm">{orderId}</p>
                </div>
              </div>

              <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                <p className="text-xs font-bold text-gray-500 uppercase mb-1">Delivering To:</p>
                <p className="text-sm font-medium text-gray-800">{address.street}, {address.city}</p>
                <p className="text-sm text-gray-600">{address.state} - {address.pincode}</p>
                <p className="text-sm text-gray-600 mt-1">Payment: <span className="font-bold">{paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span></p>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Total Paid</span>
                  <span className="font-bold text-gray-900">₹{orderTotal.toFixed(2)}</span>
                </div>
              </div>

              <div className="text-center mt-8 pt-4 border-t border-dashed border-gray-200">
                <p className="text-xs text-gray-400">Thank you for ordering from Daiz Delivery!</p>
              </div>
            </CardContent>
          </Card>

          <div className="mt-8 flex gap-4 no-print">
            <Button
              onClick={() => navigate('/menu')}
              variant="outline"
              className="flex-1 py-6 border-gray-300"
            >
              <Home className="w-4 h-4 mr-2" /> Home
            </Button>
            <Button
              onClick={handlePrint}
              className="flex-1 bg-gray-900 hover:bg-gray-800 text-white py-6"
            >
              <Printer className="w-4 h-4 mr-2" /> Print Bill
            </Button>
          </div>

        </motion.div>
      </div>
    );
  }

  // --- RENDER: CHECKOUT FORM VIEW ---
  return (
    <div className="min-h-screen bg-gray-50">

      <header className="bg-white shadow-sm sticky top-0 z-50 py-4">
        <div className="container mx-auto px-4 flex items-center justify-center">
          <div className="flex items-center gap-2 text-xl font-serif font-bold text-gray-900">
            <div className="bg-orange-600 p-1.5 rounded-lg">
              <Utensils className="w-5 h-5 text-white" />
            </div>
            Daiz <span className="text-orange-600">Delivery</span>
          </div>
        </div>
      </header>

      <div className="pt-8 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <Button
            variant="ghost"
            onClick={() => navigate('/cart')}
            className="mb-6 text-muted-foreground hover:text-orange-600 pl-0 hover:bg-transparent"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Cart
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-serif font-bold text-gray-900 mb-8">Checkout</h1>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left Column - Forms */}
              <div className="lg:col-span-2 space-y-6">
                {/* Delivery Address */}
                <Card className="border-0 shadow-sm bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <MapPin className="w-5 h-5 text-orange-600" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-800">Delivery Address</h2>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="street">Street Address *</Label>
                        <Input
                          id="street"
                          placeholder="Enter your street address"
                          value={address.street}
                          onChange={(e) => setAddress({ ...address, street: e.target.value })}
                          className="mt-1.5 bg-gray-50 border-gray-200 focus:ring-orange-500"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={address.city}
                            onChange={(e) => setAddress({ ...address, city: e.target.value })}
                            className="mt-1.5 bg-gray-50 border-gray-200 focus:ring-orange-500"
                          />
                        </div>
                        <div>
                          <Label htmlFor="state">State *</Label>
                          <Input
                            id="state"
                            value={address.state}
                            onChange={(e) => setAddress({ ...address, state: e.target.value })}
                            className="mt-1.5 bg-gray-50 border-gray-200 focus:ring-orange-500"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="pincode">Pincode *</Label>
                        <Input
                          id="pincode"
                          placeholder="Enter pincode"
                          value={address.pincode}
                          onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                          className="mt-1.5 bg-gray-50 border-gray-200 focus:ring-orange-500"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Payment Method */}
                <Card className="border-0 shadow-sm bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <CreditCard className="w-5 h-5 text-blue-600" />
                      </div>
                      <h2 className="text-xl font-bold text-gray-800">Payment Method</h2>
                    </div>

                    <div className="space-y-4">
                      {/* Cash On Delivery Card */}
                      <div
                        onClick={() => setPaymentMethod('cod')}
                        className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${paymentMethod === 'cod'
                          ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500'
                          : 'border-gray-100 hover:border-gray-200'
                          }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${paymentMethod === 'cod' ? 'border-orange-600' : 'border-gray-300'}`}>
                          {paymentMethod === 'cod' && <div className="w-2.5 h-2.5 rounded-full bg-orange-600" />}
                        </div>
                        <div className="flex-grow flex items-center gap-3">
                          <Wallet className={`w-5 h-5 ${paymentMethod === 'cod' ? 'text-orange-600' : 'text-gray-400'}`} />
                          <div>
                            <p className={`font-bold ${paymentMethod === 'cod' ? 'text-gray-900' : 'text-gray-600'}`}>Cash on Delivery</p>
                            <p className="text-xs text-gray-500">Pay when you receive</p>
                          </div>
                        </div>
                      </div>

                      {/* UPI / Cards Card */}
                      <div
                        onClick={() => setPaymentMethod('upi')}
                        className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${paymentMethod === 'upi'
                          ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500'
                          : 'border-gray-100 hover:border-gray-200'
                          }`}
                      >
                        <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${paymentMethod === 'upi' ? 'border-orange-600' : 'border-gray-300'}`}>
                          {paymentMethod === 'upi' && <div className="w-2.5 h-2.5 rounded-full bg-orange-600" />}
                        </div>
                        <div className="flex-grow flex items-center gap-3">
                          <CreditCard className={`w-5 h-5 ${paymentMethod === 'upi' ? 'text-orange-600' : 'text-gray-400'}`} />
                          <div>
                            <p className={`font-bold ${paymentMethod === 'upi' ? 'text-gray-900' : 'text-gray-600'}`}>UPI / Cards</p>
                            <p className="text-xs text-gray-500">Pay online securely</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Order Summary */}
              <div className="lg:col-span-1">
                <Card className="border-0 shadow-lg bg-white sticky top-24">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                    {loading ? (
                      <p className="text-sm text-gray-500 text-center py-4">Loading cart items...</p>
                    ) : (
                      <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                        {cartItems.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm items-center">
                            <div className="flex items-center gap-2">
                              <div className="w-5 h-5 bg-gray-100 rounded text-xs flex items-center justify-center font-bold text-gray-600">{item.quantity}</div>
                              <span className="text-gray-700 truncate max-w-[120px]">{item.name}</span>
                            </div>
                            <span className="font-semibold text-gray-900">₹{item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    <Separator className="bg-gray-100 my-4" />

                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Subtotal</span>
                        <span className="font-semibold text-gray-900">₹{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Delivery Fee</span>
                        <span className="font-semibold text-gray-900">₹{deliveryFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Platform Fee</span>
                        <span className="font-semibold text-gray-900">₹{platformFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">GST (5%)</span>
                        <span className="font-semibold text-gray-900">₹{tax.toFixed(2)}</span>
                      </div>
                      <Separator className="bg-gray-100" />
                      <div className="flex justify-between text-lg">
                        <span className="font-bold text-gray-900">Total</span>
                        <span className="font-bold text-orange-600">₹{total.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button
                      onClick={handlePlaceOrder}
                      disabled={isProcessing} // FIX: Disable when processing
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg font-semibold rounded-xl shadow-lg transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5 mr-2" />
                          Place Order
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-gray-400 text-center mt-4">
                      By placing your order, you agree to our Terms & Conditions
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;