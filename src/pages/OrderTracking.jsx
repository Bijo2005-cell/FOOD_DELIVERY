import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin, Bike, Phone, MessageSquare, CheckCircle2,
  ChefHat, Package, ChevronDown, ChevronUp, Star,
  Navigation, X, Loader2
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

const STEPS = [
  { id: 'placed', label: 'Order Placed', index: 0, icon: Package },
  { id: 'preparing', label: 'Preparing', index: 1, icon: ChefHat },
  { id: 'out_for_delivery', label: 'Out for Delivery', index: 2, icon: Bike },
  { id: 'delivered', label: 'Delivered', index: 3, icon: CheckCircle2 },
];

// --- Map Visualization Component ---
const LiveMap = ({ orderStatusIndex, driverProgress }) => {
  const pathRef = useRef(null);
  const [point, setPoint] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const path = pathRef.current;
    if (!path || typeof path.getTotalLength !== 'function') return;

    if (orderStatusIndex === 2) { // Out for Delivery
      try {
        const length = path.getTotalLength();
        const currentPos = length * (driverProgress / 100);
        const p = path.getPointAtLength(currentPos);
        setPoint({ x: p.x, y: p.y });
      } catch (error) { console.error("Map error:", error); }
    } else if (orderStatusIndex >= 3) { // Delivered
      try {
        const length = path.getTotalLength();
        const p = path.getPointAtLength(length);
        setPoint({ x: p.x, y: p.y });
      } catch (error) { console.error("Map error:", error); }
    }
  }, [driverProgress, orderStatusIndex]);

  return (
    <div className="relative w-full h-[40vh] min-h-[300px] bg-gray-100 overflow-hidden rounded-b-[3rem] shadow-inner border-b border-gray-200">
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 200" preserveAspectRatio="none">
        <path d="M-10 100 H410" stroke="#e2e8f0" strokeWidth="20" />
        <path d="M100 -10 V210" stroke="#e2e8f0" strokeWidth="20" />
        <path d="M300 -10 V210" stroke="#e2e8f0" strokeWidth="20" />
        <path ref={pathRef} d="M50 50 Q 100 50 100 100 T 300 100 T 350 150" fill="none" stroke="#fb923c" strokeWidth="4" strokeDasharray="5,5" strokeLinecap="round" className="opacity-60" />
        <circle cx="50" cy="50" r="8" fill="#c2410c" className="shadow-sm" />
        <text x="50" y="35" textAnchor="middle" fill="#c2410c" fontSize="10" fontWeight="bold">Resto</text>
        <circle cx="350" cy="150" r="8" fill="#f97316" />
        <text x="350" y="175" textAnchor="middle" fill="#f97316" fontSize="10" fontWeight="bold">Home</text>
      </svg>
      {(orderStatusIndex >= 2) && (
        <div className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-75 ease-linear flex flex-col items-center" style={{ left: `${(point.x / 400) * 100}%`, top: `${(point.y / 200) * 100}%` }}>
          <div className="bg-white p-1.5 rounded-full shadow-lg border-2 border-orange-500 z-10">
            <Bike className="w-5 h-5 text-orange-600" />
          </div>
          <div className="bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full mt-1 font-bold shadow-md whitespace-nowrap">Driver</div>
        </div>
      )}
    </div>
  );
};

const OrderTracking = () => {
  const { orderId } = useParams(); // Match App.jsx route param
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simulation State
  const [driverProgress, setDriverProgress] = useState(0);
  const [isDetailsOpen, setIsDetailsOpen] = useState(true);
  const [eta, setEta] = useState(25);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [userRating, setUserRating] = useState(0);

  // --- Fetch Order ---
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data);
      } catch (error) {
        console.error("Failed to fetch order", error);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  // --- Simulation Logic ---
  const getStatusIndex = (status) => {
    const step = STEPS.find(s => s.id === status);
    return step ? step.index : 0;
  };

  const statusIndex = order ? getStatusIndex(order.status) : 0;

  useEffect(() => {
    // Only simulate if "Out for Delivery"
    let interval;
    if (statusIndex === 2) {
      interval = setInterval(() => {
        setDriverProgress((prev) => {
          if (prev >= 100) return 0; // Loop or stop
          return prev + 0.5;
        });
      }, 200);
    }
    return () => clearInterval(interval);
  }, [statusIndex]);

  // --- Render Helpers ---
  const getStatusColor = (stepIndex) => {
    if (stepIndex < statusIndex) return "text-orange-600 bg-orange-100 border-orange-200";
    if (stepIndex === statusIndex) return "text-white bg-orange-500 border-orange-500 shadow-lg shadow-orange-200 animate-pulse";
    return "text-gray-300 bg-gray-50 border-gray-200";
  };

  const getLineColor = (stepIndex) => {
    if (stepIndex < statusIndex) return "bg-orange-500";
    return "bg-gray-200";
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-10 h-10 animate-spin text-orange-600" /></div>;
  if (!order) return <div className="min-h-screen flex items-center justify-center">Order not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 w-full shadow-2xl overflow-hidden relative flex flex-col">

      {/* Header */}
      <div className="bg-white px-6 py-4 flex items-center justify-between shadow-sm z-20 relative">
        <button onClick={() => navigate('/orders')} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
          <Navigation className="w-6 h-6 rotate-180" />
        </button>
        <div className="text-center">
          <h1 className="text-sm text-gray-500 font-medium">Order Tracking</h1>
          <p className="font-bold text-gray-900 text-lg">#{order._id.slice(-6).toUpperCase()}</p>
        </div>
        <button className="px-4 py-2 hover:bg-orange-50 rounded-full text-orange-600 font-bold text-sm transition-colors">Help</button>
      </div>

      <LiveMap orderStatusIndex={statusIndex} driverProgress={driverProgress} />

      <div className="px-4 pb-32 -mt-8 relative z-10 max-w-4xl w-full mx-auto flex-1">
        {/* Status Card */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-end mb-6">
            <div>
              <p className="text-gray-500 text-sm mb-1 font-medium">Status</p>
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight capitalize">
                {order.status.replace('_', ' ')}
              </h2>
            </div>
          </div>

          <div className="relative pl-2">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex gap-6 mb-8 last:mb-0 relative group">
                {index !== STEPS.length - 1 && (
                  <div className={`absolute left-[19px] top-10 w-[3px] h-[calc(100%-16px)] ${getLineColor(index)} transition-colors duration-500 rounded-full`}></div>
                )}
                <div className={`w-10 h-10 rounded-full border-[3px] flex items-center justify-center z-10 bg-white transition-all duration-300 ${getStatusColor(index)}`}>
                  <step.icon className="w-5 h-5" />
                </div>
                <div className={`flex-1 pt-1 transition-opacity duration-300 ${index > statusIndex ? 'opacity-40' : 'opacity-100'}`}>
                  <h3 className="font-bold text-base text-gray-900">{step.label}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary Dropdown */}
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100 h-fit">
          <button onClick={() => setIsDetailsOpen(!isDetailsOpen)} className="w-full p-6 flex items-center justify-between bg-white hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Package className="w-5 h-5" /></div>
              <span className="font-bold text-gray-800 text-lg">Order Summary</span>
            </div>
            {isDetailsOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>

          {isDetailsOpen && (
            <div className="px-6 pb-6 pt-2">
              <ul className="space-y-5">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-start text-sm">
                    <div className="flex gap-4">
                      <div className="bg-orange-50 text-orange-700 font-bold px-2.5 py-1 rounded-md text-xs h-fit min-w-[32px] text-center border border-orange-100">{item.quantity}x</div>
                      <div><p className="font-bold text-gray-800 text-base">{item.name}</p></div>
                    </div>
                    <span className="font-bold text-gray-600">₹{item.price.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t-2 border-dashed border-gray-100 mt-6 pt-4 flex justify-between items-center">
                <span className="font-bold text-gray-500">Total Amount</span>
                <span className="font-extrabold text-2xl text-orange-600">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;