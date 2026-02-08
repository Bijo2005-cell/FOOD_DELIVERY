import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft, Package, Clock, ShoppingBag, X,
    ChevronRight, MapPin, Receipt, Star, Truck
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api';

// --- Styles & Animations ---
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Roboto:wght@100..900&display=swap');
  .font-serif { font-family: 'Lora', serif; }
  .font-sans { font-family: 'Roboto', sans-serif; }
  
  .glass-card {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 237, 213, 0.5);
  }
  
  /* Custom Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #fff7ed; }
  ::-webkit-scrollbar-thumb { background: #fdba74; border-radius: 10px; }
  ::-webkit-scrollbar-thumb:hover { background: #f97316; }
`;

const CustomerOrder = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState('all');

    // --- Fetch Orders ---
    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/my-orders');
            setOrders(response.data);
        } catch (error) {
            console.error("Failed to fetch orders", error);
            toast.error("Could not load your orders");
        } finally {
            setLoading(false);
        }
    };

    // --- Cancel Order ---
    const cancelOrder = async (orderId, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to cancel this order?")) return;

        try {
            await api.put(`/orders/${orderId}`, { status: 'cancelled' });
            toast.success("Order cancelled successfully");
            setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to cancel order");
        }
    };

    // --- Formatting Helpers ---
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered': return 'bg-green-100 text-green-700 border-green-200';
            case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
            case 'out_for_delivery': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'preparing': return 'bg-orange-100 text-orange-700 border-orange-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const filteredOrders = orders.filter(order => {
        if (selectedFilter === 'all') return true;
        if (selectedFilter === 'active') return ['placed', 'preparing', 'out_for_delivery'].includes(order.status);
        return order.status === selectedFilter;
    });

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-orange-50">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-orange-600 font-medium animate-pulse">Loading amazing food...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FFFBF7] font-sans pb-20">
            <style>{styles}</style>

            {/* --- Header --- */}
            <div className="bg-white sticky top-0 z-40 shadow-sm border-b border-orange-100">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/customer')}
                            className="p-2.5 rounded-full hover:bg-orange-50 text-gray-600 hover:text-orange-600 transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-serif font-bold text-gray-900">Your Orders</h1>
                            <p className="text-sm text-gray-500">Track and manage your deliveries</p>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <div className="bg-orange-100 px-4 py-2 rounded-full flex items-center gap-2 text-orange-700 text-sm font-bold">
                            <ShoppingBag className="w-4 h-4" />
                            <span>{orders.length} Orders</span>
                        </div>
                    </div>
                </div>

                {/* --- Filter Tabs --- */}
                <div className="max-w-5xl mx-auto px-4 mt-2 mb-0 overflow-x-auto scrollbar-hide">
                    <div className="flex gap-2 pb-4">
                        {['all', 'active', 'delivered', 'cancelled'].map(filter => (
                            <button
                                key={filter}
                                onClick={() => setSelectedFilter(filter)}
                                className={`px-5 py-2 rounded-full text-sm font-bold capitalize transition-all whitespace-nowrap ${selectedFilter === filter
                                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-200 scale-105'
                                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-orange-50 hover:border-orange-200'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
                <AnimatePresence mode="popLayout">
                    {filteredOrders.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center py-20 text-center"
                        >
                            <div className="w-32 h-32 bg-orange-50 rounded-full flex items-center justify-center mb-6">
                                <Receipt className="w-12 h-12 text-orange-200" />
                            </div>
                            <h3 className="text-2xl font-serif font-bold text-gray-900">No orders found</h3>
                            <p className="text-gray-500 mt-2 mb-8 max-w-xs">Looks like you haven't ordered anything in this category yet.</p>
                            <button onClick={() => navigate('/menu')} className="px-8 py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-colors shadow-lg shadow-orange-200">
                                Browse Menu
                            </button>
                        </motion.div>
                    ) : (
                        filteredOrders.map((order, idx) => (
                            <motion.div
                                key={order._id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                layout
                                className="glass-card rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group"
                            >
                                {/* --- Order Header --- */}
                                <div className="p-6 md:p-8 border-b border-orange-50">
                                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-6">
                                        <div className="flex gap-4">
                                            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-orange-200 transform group-hover:rotate-12 transition-transform">
                                                <ShoppingBag className="w-7 h-7" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h3 className="text-lg font-bold text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusColor(order.status)}`}>
                                                        {order.status.replace('_', ' ')}
                                                    </span>
                                                </div>
                                                <p className="text-gray-500 text-sm mt-1 flex items-center gap-2">
                                                    <Clock className="w-3.5 h-3.5" /> {formatDate(order.createdAt)}
                                                </p>
                                            </div>
                                        </div>

                                        {(order.status === 'placed' || order.status === 'preparing') && (
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={(e) => cancelOrder(order._id, e)}
                                                    className="px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors border border-red-100"
                                                >
                                                    Cancel Order
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* --- Items List --- */}
                                    <div className="space-y-4">
                                        {order.items.map((item, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-gray-50/50 rounded-xl hover:bg-white border border-transparent hover:border-orange-100 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-white rounded-lg overflow-hidden shadow-sm border border-gray-100 relative">
                                                        {item.image ? (
                                                            <img
                                                                src={`/uploads/${item.image}`}
                                                                className="w-full h-full object-cover"
                                                                alt={item.name}
                                                                onError={(e) => e.target.src = "https://via.placeholder.com/150"}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                                                                <ShoppingBag className="w-6 h-6" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-800">{item.name}</p>
                                                        <p className="text-xs text-gray-500">{item.quantity} x ₹{item.price}</p>
                                                    </div>
                                                </div>
                                                <p className="font-bold text-gray-900">₹{item.price * item.quantity}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* --- Bill Details Footer --- */}
                                <div className="bg-orange-50/30 p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                                    <div className="w-full md:w-auto space-y-2 text-sm text-gray-600 min-w-[200px]">
                                        <div className="flex justify-between">
                                            <span>Item Total</span>
                                            <span>₹{order.totalAmount}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Delivery Fee</span>
                                            <span className="text-green-600 font-bold">FREE</span>
                                        </div>
                                        <div className="flex justify-between border-t border-gray-200 pt-2 mt-2">
                                            <span className="font-bold text-gray-900 text-base">Grand Total</span>
                                            <span className="font-bold text-orange-600 text-xl font-serif">₹{order.totalAmount}</span>
                                        </div>
                                    </div>

                                    <div className="w-full md:w-auto flex flex-col gap-3">
                                        <button
                                            onClick={() => navigate(`/order-tracking/${order._id}`)}
                                            className="w-full md:w-auto px-8 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-lg hover:shadow-orange-200 flex items-center justify-center gap-2"
                                        >
                                            <MapPin className="w-4 h-4" /> Track Order
                                        </button>
                                        {order.status === 'delivered' && (
                                            <div className="text-center">
                                                <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100 flex items-center justify-center gap-1 mx-auto">
                                                    <Star className="w-3 h-3 fill-green-600" /> Rate Order
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default CustomerOrder;
