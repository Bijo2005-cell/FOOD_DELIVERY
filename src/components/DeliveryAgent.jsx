import React, { useEffect, useState, useRef } from 'react';
import {
   Bike, DollarSign, Navigation, Power, User, CheckCircle,
   Clock, ChevronRight, Wallet, Award, TrendingUp,
   Phone, Shield, History, Star,
   MessageCircle, Siren, Battery, MapPin, Gift, X, Send,
   Bell, FileText, Settings, LogOut, ChevronRight as ArrowRight,
   BarChart3, Truck, Utensils
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api'; // Import API client

// ==========================================
// MOCK DATA (Retained only where API is pending)
// ==========================================

const DOCUMENTS = [
   { name: 'Driving License', status: 'Verified', date: 'Exp: 2028' },
   { name: 'Vehicle Insurance', status: 'Expiring Soon', date: 'Exp: Dec 15' },
   { name: 'Pollution Certificate', status: 'Verified', date: 'Exp: 2026' },
];

const NOTIFICATIONS = [
   { id: 1, title: 'Welcome to Daiz Delivery', msg: 'Start your shift to receive orders.', time: 'Now', type: 'info' }
];

// ==========================================
// SUB-COMPONENTS (Keep visual components as is)
// ==========================================

const NotificationPanel = ({ onClose }) => (
   <div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm animate-in fade-in" onClick={onClose}>
      <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl p-4 animate-in slide-in-from-right duration-300" onClick={e => e.stopPropagation()}>
         <div className="flex justify-between items-center mb-6 pb-4 border-b">
            <h2 className="font-bold text-lg flex items-center gap-2">
               <Bell size={20} className="text-orange-600" /> Notifications
            </h2>
            <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full"><X size={20} /></button>
         </div>
         <div className="space-y-4">
            {NOTIFICATIONS.map(n => (
               <div key={n.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-orange-50 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start mb-1">
                     <h4 className="font-bold text-sm text-slate-800">{n.title}</h4>
                     <span className="text-[10px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{n.msg}</p>
               </div>
            ))}
         </div>
      </div>
   </div>
);

const LevelProgress = ({ tier, points }) => (
   <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-5 text-white mb-6 relative overflow-hidden">
      <div className="absolute right-0 top-0 opacity-10"><Award size={80} /></div>
      <div className="relative z-10">
         <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Tier</span>
            <span className="text-xs font-bold bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded border border-yellow-500/50">LEVEL 4</span>
         </div>
         <h2 className="text-2xl font-black italic tracking-wide mb-4 text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500">
            {tier} PARTNER
         </h2>
         <div className="h-2 bg-slate-700 rounded-full mb-2 overflow-hidden">
            <div className="h-full bg-yellow-500 w-[75%] shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
         </div>
         <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>{points} pts</span>
            <span>Next: Diamond (500 pts)</span>
         </div>
      </div>
   </div>
);

const SafetyModal = ({ onClose }) => (
   <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-t-2xl sm:rounded-2xl p-6 relative animate-in slide-in-from-bottom-10">
         <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-slate-100 rounded-full hover:bg-slate-200">
            <X size={20} />
         </button>

         <div className="text-center mb-6">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
               <Siren size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Emergency Toolkit</h2>
            <p className="text-sm text-slate-500">Only use in case of real emergencies.</p>
         </div>

         <div className="space-y-3">
            <button className="w-full flex items-center gap-4 p-4 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-transform active:scale-95">
               <Phone size={24} />
               <div className="text-left">
                  <div className="text-sm opacity-90">Call Police</div>
                  <div className="text-lg">100</div>
               </div>
            </button>
            <button className="w-full flex items-center gap-4 p-4 bg-white border-2 border-slate-200 text-slate-900 rounded-xl font-bold hover:bg-slate-50 transition-transform active:scale-95">
               <Shield size={24} className="text-blue-600" />
               <div className="text-left">
                  <div className="text-sm text-slate-500">24x7 Support Helpline</div>
                  <div className="text-base">Get Help</div>
               </div>
            </button>
         </div>
      </div>
   </div>
);

const ChatInterface = ({ customerName, onClose }) => {
   const [msgs, setMsgs] = useState([]);
   const [input, setInput] = useState('');
   const endRef = useRef(null);

   const send = () => {
      if (!input.trim()) return;
      setMsgs([...msgs, { sender: 'me', text: input, time: 'Now' }]);
      setInput('');
      setTimeout(() => {
         endRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
   };

   return (
      <div className="fixed inset-0 z-[70] bg-white flex flex-col sm:max-w-md sm:mx-auto sm:inset-y-10 sm:rounded-2xl sm:shadow-2xl animate-in slide-in-from-bottom-full duration-300">
         <div className="p-4 border-b flex items-center gap-3 bg-slate-50">
            <button onClick={onClose}><X size={24} className="text-slate-600" /></button>
            <div className="flex-1">
               <h3 className="font-bold text-slate-800">{customerName}</h3>
               <p className="text-xs text-green-600 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Online</p>
            </div>
            <Phone size={20} className="text-slate-400" />
         </div>

         <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            <div className="text-center text-xs text-slate-400 my-4">Today</div>
            {msgs.map((m, i) => (
               <div key={i} className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.sender === 'me' ? 'bg-orange-500 text-white rounded-tr-none' : 'bg-white border shadow-sm rounded-tl-none text-slate-800'}`}>
                     {m.text}
                     <div className={`text-[10px] mt-1 text-right ${m.sender === 'me' ? 'text-orange-100' : 'text-slate-400'}`}>{m.time}</div>
                  </div>
               </div>
            ))}
            <div ref={endRef} />
         </div>

         <div className="p-3 border-t bg-white flex gap-2">
            <input
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Type a message..."
               className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
               onKeyDown={(e) => e.key === 'Enter' && send()}
            />
            <button onClick={send} className="p-2 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition-transform active:scale-90">
               <Send size={18} />
            </button>
         </div>
      </div>
   );
};

// ==========================================
// MAIN COMPONENT (With Real API Logic)
// ==========================================
const DeliveryDashboard = () => {
   // App State
   const [activeTab, setActiveTab] = useState('home');
   const [isOnline, setIsOnline] = useState(false);
   const [showNotifs, setShowNotifs] = useState(false);
   const [showSafety, setShowSafety] = useState(false);
   const [showChat, setShowChat] = useState(false);
   const [batterySaver, setBatterySaver] = useState(false);
   const [userProfile, setUserProfile] = useState(JSON.parse(localStorage.getItem('user')) || { username: 'Partner' });

   // Delivery Logic State
   const [deliveryState, setDeliveryState] = useState('IDLE'); // IDLE, REQUEST, PICKUP, TRAVEL, DELIVERED
   const [activeOrder, setActiveOrder] = useState(null);

   // Stats
   const [stats, setStats] = useState({ wallet: 0, trips: 0, hours: 0, history: [] });

   // 1. Check for Active Orders on Mount & Fetch Stats
   useEffect(() => {
      const init = async () => {
         try {
            // Fetch Active Order
            const activeRes = await api.get('/delivery/active');
            if (activeRes.data) {
               console.log("Found active order:", activeRes.data);
               setActiveOrder(activeRes.data);
               setIsOnline(true);

               // Restore State
               // Backend returns 'ready' for accepted orders too, but assigned to agent.
               if (activeRes.data.status === 'ordered' || activeRes.data.status === 'placed') {
                  setDeliveryState('PICKUP');
               } else if (activeRes.data.status === 'ready') {
                  // If it's ready and assigned to me (which getActiveOrder filters for), it's pickup phase
                  setDeliveryState('PICKUP');
               } else if (activeRes.data.status === 'out_for_delivery') {
                  setDeliveryState('TRAVEL');
               }
            }

            // Fetch Stats
            const histRes = await api.get('/delivery/history');
            if (histRes.data) {
               setStats(prev => ({
                  ...prev,
                  wallet: histRes.data.earnings,
                  trips: histRes.data.count,
                  history: histRes.data.history
               }));
            }
         } catch (e) {
            console.error("Init Error", e);
         }
      };
      init();
   }, []);

   // 2. Poll for New Orders (Only when Online & Idle)
   useEffect(() => {
      let timer;
      if (isOnline && deliveryState === 'IDLE') {
         const poll = async () => {
            try {
               const res = await api.get('/delivery/available');
               if (res.data && res.data.length > 0) {
                  // Found an order! Show request
                  setActiveOrder(res.data[0]); // Just pick the first one for now
                  setDeliveryState('REQUEST');
               }
            } catch (e) {
               console.error("Polling Error", e);
            }
         };

         // Poll every 5 seconds
         timer = setInterval(poll, 5000);
         poll(); // Run immediately
      }
      return () => clearInterval(timer);
   }, [isOnline, deliveryState]);

   // Actions
   const handleAccept = async () => {
      try {
         await api.post(`/delivery/accept/${activeOrder.id}`);
         setDeliveryState('PICKUP');
         toast.success("Order Accepted! Head to restaurant.");
      } catch (e) {
         toast.error("Failed to accept order");
         setDeliveryState('IDLE');
         setActiveOrder(null);
      }
   };

   const handleReject = () => {
      setDeliveryState('IDLE');
      setActiveOrder(null);
   };

   const advanceDeliveryStage = async () => {
      try {
         if (deliveryState === 'PICKUP') {
            await api.put(`/delivery/status/${activeOrder.id}`, { status: 'out_for_delivery' });
            setDeliveryState('TRAVEL');
            toast.success("Order Picked Up!");
         }
         else if (deliveryState === 'TRAVEL') {
            await api.put(`/delivery/status/${activeOrder.id}`, { status: 'delivered' });
            setDeliveryState('DELIVERED');

            // Refresh stats
            const histRes = await api.get('/delivery/history');
            if (histRes.data) {
               setStats(prev => ({ ...prev, wallet: histRes.data.earnings, trips: histRes.data.count, history: histRes.data.history }));
            }
         }
         else if (deliveryState === 'DELIVERED') {
            setDeliveryState('IDLE');
            setActiveOrder(null);
         }
      } catch (e) {
         toast.error("Action Failed. Please try again.");
      }
   };

   // --- RENDERERS ---

   const renderHeader = () => (
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 px-4 py-3 shadow-sm">
         <div className="flex justify-between items-center">
            {/* Left: Brand/Status */}
            <div className="flex items-center gap-3">
               <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse' : 'bg-slate-300'}`} />
               <h1 className="text-lg font-black tracking-tight text-slate-800">
                  Daiz<span className="text-orange-600">Delivery</span>
               </h1>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2">
               <button
                  onClick={() => setBatterySaver(!batterySaver)}
                  className={`p-2 rounded-full transition-all active:scale-95 ${batterySaver ? 'bg-green-100 text-green-700' : 'bg-slate-50 text-slate-400'}`}
               >
                  <Battery size={20} className={batterySaver ? 'fill-current' : ''} />
               </button>

               <button onClick={() => setShowSafety(true)} className="p-2 bg-red-50 text-red-600 rounded-full animate-pulse border border-red-100 mx-1">
                  <Shield size={20} />
               </button>

               <button
                  onClick={() => setShowNotifs(true)}
                  className="relative p-2 bg-slate-50 hover:bg-orange-50 text-slate-600 hover:text-orange-600 rounded-full transition-all active:scale-95"
               >
                  <Bell size={20} />
                  <span className="absolute top-1 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white" />
               </button>

               <button
                  onClick={() => setIsOnline(!isOnline)}
                  className={`px-4 py-1.5 rounded-full font-bold text-sm transition-all shadow-md active:scale-95 ml-1 ${isOnline ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-slate-800 text-white hover:bg-slate-900'
                     }`}
               >
                  {isOnline ? 'GO OFF' : 'GO ON'}
               </button>
            </div>
         </div>
      </header>
   );

   const renderHomeTab = () => (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">

         {/* 1. OFFLINE STATE */}
         {!isOnline && (
            <div className="mx-4 mt-6 bg-slate-900 rounded-3xl p-8 text-center text-white relative overflow-hidden shadow-xl">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
               <div className="relative z-10">
                  <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-slate-700">
                     <Power size={32} className="text-slate-400" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">You are Offline</h2>
                  <p className="text-slate-400 mb-6 text-sm">Go online to start receiving orders in your area.</p>
                  <button onClick={() => setIsOnline(true)} className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-green-900/20 active:scale-95">
                     START SHIFT
                  </button>
               </div>
            </div>
         )}

         {/* 2. ONLINE & SEARCHING */}
         {isOnline && deliveryState === 'IDLE' && (
            <div className="mx-4 mt-6">
               <div className="bg-orange-50 border border-orange-100 rounded-2xl p-6 text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent animate-[shimmer_2s_infinite]" />
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm animate-bounce">
                     <Bike size={28} className="text-orange-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">Searching for Orders...</h3>
                  <p className="text-xs text-slate-500 font-medium">You are in a high demand zone</p>
               </div>

               {/* Map Radar */}
               <div className="mt-4 h-64 bg-slate-100 rounded-2xl relative overflow-hidden group border border-slate-200">
                  <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="w-32 h-32 bg-blue-500/5 rounded-full animate-ping" />
                     <div className="absolute w-48 h-48 border border-blue-200 rounded-full animate-ping [animation-delay:0.5s]" />
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                     <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg" />
                  </div>
               </div>
            </div>
         )}

         {/* 3. REQUEST POPUP */}
         {isOnline && deliveryState === 'REQUEST' && activeOrder && (
            <div className="fixed bottom-0 left-0 right-0 p-4 z-50 animate-in slide-in-from-bottom duration-300">
               <div className="bg-white rounded-3xl shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.2)] p-6 border border-slate-100 max-h-[85vh] overflow-y-auto">
                  {/* Header / Timer */}
                  <div className="flex justify-between items-center mb-6">
                     <div className="flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold">
                        <Clock size={12} className="animate-pulse" /> Expires in 30s
                     </div>
                     {activeOrder.surgeBonus > 0 && (
                        <div className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                           <TrendingUp size={12} /> Surge Active
                        </div>
                     )}
                  </div>

                  {/* Big Money */}
                  <div className="text-center mb-6">
                     <div className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Estimated Earnings</div>
                     <div className="text-5xl font-black text-slate-800 tracking-tight">
                        ₹{activeOrder.earning + activeOrder.surgeBonus}
                     </div>
                  </div>

                  {/* Locations */}
                  <div className="space-y-6 relative mb-6">
                     <div className="absolute left-[19px] top-3 bottom-8 w-0.5 bg-slate-200 -z-10" />
                     <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-800 flex items-center justify-center shrink-0 z-10">
                           <div className="w-3 h-3 bg-slate-800 rounded-full" />
                        </div>
                        <div>
                           <h4 className="font-bold text-slate-900">{activeOrder.restaurant}</h4>
                           <p className="text-sm text-slate-500">{activeOrder.pickup}</p>
                        </div>
                     </div>
                     <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center shrink-0 z-10 shadow-lg shadow-green-200">
                           <MapPin size={18} />
                        </div>
                        <div>
                           <h4 className="font-bold text-slate-900">{activeOrder.customer}</h4>
                           <p className="text-sm text-slate-500">{activeOrder.drop} • {activeOrder.distance} km</p>
                        </div>
                     </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">
                        <Utensils size={12} /> Order Summary ({activeOrder.items?.length || 0} items)
                     </div>
                     <div className="space-y-2">
                        {activeOrder.items?.map((item, idx) => (
                           <div key={idx} className="flex justify-between items-center text-sm">
                              <span className="text-slate-700">{item.name}</span>
                              <span className="font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm">x{item.qty}</span>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-3 gap-4">
                     <button onClick={handleReject} className="col-span-1 py-4 rounded-2xl bg-slate-100 font-bold text-slate-600 hover:bg-slate-200 transition-colors">Pass</button>
                     <button onClick={handleAccept} className="col-span-2 py-4 rounded-2xl bg-slate-900 text-white font-bold text-lg shadow-xl hover:scale-[1.02] active:scale-95 transition-all">Accept Order</button>
                  </div>
               </div>
            </div>
         )}

         {/* 4. ACTIVE DELIVERY MAP & CONTROLS */}
         {isOnline && ['PICKUP', 'TRAVEL', 'DELIVERED'].includes(deliveryState) && activeOrder && (
            <div className="mx-4 mt-4 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4">
               {/* Map Area */}
               <div className="h-56 bg-slate-100 relative group overflow-hidden">
                  <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

                  {deliveryState === 'DELIVERED' ? (
                     <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-500 text-white z-20">
                        <CheckCircle size={64} className="animate-bounce mb-4" />
                        <h2 className="text-3xl font-black">Delivered!</h2>
                        <p className="font-medium opacity-90">₹{activeOrder.earning + activeOrder.surgeBonus} added to wallet</p>
                     </div>
                  ) : (
                     <>
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                           <path d="M 50 100 Q 150 50 300 100" fill="none" stroke="#F97316" strokeWidth="4" strokeDasharray="8 4" className="animate-[dash_20s_linear_infinite]" />
                        </svg>
                        <div className={`absolute transition-all duration-10000 ease-linear top-1/2 -translate-y-1/2 z-10 ${deliveryState === 'TRAVEL' ? 'left-[80%]' : 'left-[20%]'}`}>
                           <div className="bg-white p-2 rounded-full shadow-lg border-2 border-orange-500">
                              <Bike size={24} className="text-orange-600" />
                           </div>
                        </div>
                     </>
                  )}
               </div>

               {/* Controls */}
               {deliveryState !== 'DELIVERED' && (
                  <div className="p-6">
                     <div className="flex items-center justify-between mb-6">
                        <div>
                           <h3 className="text-xl font-bold text-slate-800">{activeOrder.customer}</h3>
                           <p className="text-sm text-slate-500">{activeOrder.address}</p>
                        </div>
                        <div className="flex gap-3">
                           <button onClick={() => setShowChat(true)} className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100"><MessageCircle size={20} /></button>
                           <button className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100"><Phone size={20} /></button>
                        </div>
                     </div>

                     <div className="relative h-14 bg-slate-100 rounded-full overflow-hidden select-none touch-none" onClick={advanceDeliveryStage}>
                        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-400 pointer-events-none uppercase tracking-widest">
                           {deliveryState === 'PICKUP' ? 'Swipe to Pickup' : 'Swipe to Deliver'}
                        </div>
                        <div className="absolute left-1 top-1 bottom-1 w-12 bg-slate-900 rounded-full flex items-center justify-center cursor-pointer shadow-md group">
                           <ChevronRight size={20} className="text-white group-hover:ml-1 transition-all" />
                        </div>
                     </div>
                  </div>
               )}

               {deliveryState === 'DELIVERED' && (
                  <div className="p-6">
                     <button onClick={advanceDeliveryStage} className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800">Find Next Order</button>
                  </div>
               )}
            </div>
         )}
      </div>
   );

   const renderEarningsTab = () => (
      <div className="px-4 py-6 animate-in fade-in duration-500 pb-24">
         <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-xl mb-6">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Balance</p>
            <div className="flex items-baseline gap-1 mb-6">
               <span className="text-4xl font-black">₹{stats.wallet}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
               <button className="bg-white text-slate-900 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                  <Wallet size={16} /> Withdraw
               </button>
               <button className="bg-white/10 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-white/20 transition-colors flex items-center justify-center gap-2">
                  <History size={16} /> History
               </button>
            </div>
         </div>

         <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <BarChart3 size={18} className="text-orange-500" /> Recent Deliveries
               </h3>
            </div>
            <div className="space-y-3">
               {stats.history && stats.history.length > 0 ? stats.history.map((order, idx) => (
                  <div key={idx} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                     <div>
                        <div className="font-bold text-sm text-slate-800">{order.restaurant}</div>
                        <div className="text-xs text-slate-500">{new Date(order.updatedAt).toLocaleTimeString()}</div>
                     </div>
                     <div className="font-bold text-green-600">+₹50</div>
                  </div>
               )) : <p className="text-sm text-slate-400 text-center py-4">No recent deliveries</p>}
            </div>
         </div>
      </div>
   );

   const renderProfileTab = () => (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 bg-slate-50 min-h-screen">
         <div className="bg-white pb-6 pt-8 px-4 border-b border-slate-200">
            <div className="flex items-center gap-4 mb-6">
               <div className="w-20 h-20 bg-slate-100 rounded-full border-4 border-white shadow-lg overflow-hidden relative">
                  <User size={40} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400" />
               </div>
               <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-900">{userProfile.username}</h2>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                     <MapPin size={14} /> ID: #{userProfile._id?.slice(-6).toUpperCase()}
                  </div>
                  <div className="flex items-center gap-1">
                     {[1, 2, 3, 4, 5].map(s => <Star key={s} size={14} className="fill-yellow-400 text-yellow-400" />)}
                     <span className="text-xs font-bold ml-1 text-slate-700">5.0</span>
                  </div>
               </div>
            </div>

            <LevelProgress tier="Platinum" points={stats.trips * 10} />

            <div className="grid grid-cols-3 gap-3">
               {[
                  { label: 'Trips', val: stats.trips, icon: Truck },
                  { label: 'Hours', val: '4', icon: Clock },
                  { label: 'Total', val: `₹${stats.wallet}`, icon: Gift },
               ].map((s, i) => (
                  <div key={i} className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-center">
                     <s.icon size={16} className="mx-auto mb-1 text-slate-400" />
                     <div className="font-bold text-slate-800">{s.val}</div>
                     <div className="text-[10px] text-slate-500 uppercase">{s.label}</div>
                  </div>
               ))}
            </div>
         </div>

         <div className="p-4 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
               <button className="w-full flex justify-between items-center p-4 hover:bg-red-50 text-left group" onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  window.location.href = '/login';
               }}>
                  <div className="flex items-center gap-3">
                     <LogOut size={20} className="text-red-500" />
                     <span className="font-medium text-red-600">Logout</span>
                  </div>
               </button>
            </div>
         </div>
      </div>
   );

   return (
      <div className="min-h-screen bg-white font-sans text-slate-900 pb-safe relative">
         <style>{`
          @keyframes dash { to { stroke-dashoffset: -100; } }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
       `}</style>

         {renderHeader()}

         <main className="max-w-md mx-auto">
            {activeTab === 'home' && renderHomeTab()}
            {activeTab === 'earnings' && renderEarningsTab()}
            {activeTab === 'profile' && renderProfileTab()}
         </main>

         {/* Overlays */}
         {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
         {showSafety && <SafetyModal onClose={() => setShowSafety(false)} />}
         {showChat && activeOrder && <ChatInterface customerName={activeOrder.customer} onClose={() => setShowChat(false)} />}

         {/* Bottom Nav */}
         <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-2 flex justify-around items-center z-40 pb-safe shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
            {[
               { id: 'home', label: 'Orders', icon: Navigation },
               { id: 'earnings', label: 'Earnings', icon: DollarSign },
               { id: 'profile', label: 'Profile', icon: User },
            ].map(tab => (
               <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === tab.id
                     ? 'text-orange-600 -translate-y-1 bg-orange-50 font-bold'
                     : 'text-slate-400 hover:bg-slate-50'
                     }`}
               >
                  <tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                  <span className="text-[10px]">{tab.label}</span>
               </button>
            ))}
         </nav>
      </div>
   );
};

export default DeliveryDashboard;