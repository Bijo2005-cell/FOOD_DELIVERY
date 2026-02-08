import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, ShoppingBag, Menu, X, Star,
  Clock, MapPin, ChevronLeft, ChevronRight, ChevronDown,
  Flame, Tag, ArrowRight, Plus, Minus, Heart, Receipt, AlertCircle, LogOut
} from 'lucide-react';

// --- FIXED IMPORTS ---
import MenuComponent from '../components/Menu';
import Cart from '../components/Cart';
import { useCart } from '../context/CartContext';
import api from '@/services/api';
// ---------------------

import homeImg from '../assets/home-img.png';
import logoImg from '../assets/logo.jpg'; // Import new logo
// Static imports kept for fallbacks or hero sections if needed
import sadhyaImg from '../assets/Sadhya.jpg';
import biryaniImg from '../assets/biryani.png';
import dosaImg from '../assets/dosa.jpg';
import puttuImg from '../assets/Puttu & Kadala.jpg';
import appamImg from '../assets/Appam & Stew.jpg';
import fishImg from '../assets/kerala-meals.jpg';
import { toast } from 'sonner';

// --- Global Styles & Keyframes ---
const styles = `
  /* Import Fonts from Home.css requirements */
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Roboto:wght@100..900&display=swap');

  /* Global Font Variables */
  :root {
    --heading-font: 'Lora', serif;
    --body-font: 'Roboto', sans-serif;
  }

  /* Apply Fonts Globally */
  body {
    font-family: var(--body-font);
  }
  
  /* Override Tailwind's font-serif with Lora */
  .font-serif {
    font-family: var(--heading-font) !important;
  }

  /* Animation Keyframes */
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes slideInRight {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  @keyframes bounceSlow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  @keyframes scaleUp {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-15px); }
  }
  @keyframes wiggle {
    0%, 100% { transform: rotate(-2deg); }
    50% { transform: rotate(2deg); }
  }
  @keyframes pulse-scale {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
  @keyframes spin-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  /* Utility Classes */
  .animate-fade-in { animation: fadeIn 0.8s ease-out forwards; }
  .animate-slide-in-right { animation: slideInRight 0.5s ease-out forwards; }
  .animate-bounce-slow { animation: bounceSlow 3s infinite ease-in-out; }
  .animate-scale-up { animation: scaleUp 0.3s ease-out forwards; }
  .animate-fade-in-up { animation: fadeInUp 0.8s ease-out forwards; }
  .animate-float { animation: float 6s ease-in-out infinite; }
  .animate-bounce { animation: bounce 2s infinite ease-in-out; }
  .animate-wiggle { animation: wiggle 1.5s infinite ease-in-out; }
  .animate-pulse-scale { animation: pulse-scale 2s infinite ease-in-out; }
  .animate-spin-slow { animation: spin-slow 8s linear infinite; }
  
  .scrollbar-hide::-webkit-scrollbar {
      display: none;
  }
  .scrollbar-hide {
      -ms-overflow-style: none;
      scrollbar-width: none;
  }
  
  /* Perspective for 3D effects */
  .perspective-1000 {
    perspective: 1000px;
  }
`;

// --- Mock Data ---
const IMAGES = {
  hero: homeImg,
  sadhya: sadhyaImg,
  biryani: biryaniImg,
  dosa: dosaImg,
  puttu: puttuImg,
  appam: appamImg,
  fish: fishImg,
};

const OFFERS = [
  { id: 1, title: '50% OFF', desc: 'First order above ₹500', code: 'WELCOME50', bg: 'bg-orange-100', text: 'text-orange-600', icon: Flame },
  { id: 2, title: 'Free Payasam', desc: 'On weekend orders', code: 'SWEETWKND', bg: 'bg-yellow-100', text: 'text-yellow-600', icon: Star },
  { id: 3, title: 'Flat 20%', desc: 'Breakfast items', code: 'MORNING20', bg: 'bg-green-100', text: 'text-green-600', icon: Tag },
];

const REVIEWS = [
  { id: 1, author: 'Ramesh K.', text: 'The Sadhya was absolutely authentic. Delivered hot!', rating: 5 },
  { id: 2, author: 'Anjali S.', text: 'Super fast delivery. Got my Biryani in 20 mins.', rating: 4.5 },
  { id: 3, author: 'Priya N.', text: 'Love the app interface and the discounts.', rating: 5 },
];

const FAQS = [
  { id: 1, question: "What are your delivery hours?", answer: "We deliver from 7:00 AM to 11:00 PM every day. Breakfast items are available until 11:00 AM." },
  { id: 2, question: "Is there a minimum order value?", answer: "There is no minimum order value for delivery, but orders below ₹200 attract a small delivery fee." },
  { id: 3, question: "Do you offer contactless delivery?", answer: "Yes! You can choose 'Leave at door' option during checkout for a completely contactless experience." },
  { id: 4, question: "How can I track my order?", answer: "Once placed, you can track your order in real-time from the 'My Orders' section in the app." },
];

// --- Custom Hooks ---

const useScrollReveal = () => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible];
};

// --- Sub-Components ---

const RevealSection = ({ children, className = "", ...props }) => {
  const [ref, isVisible] = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

const SectionHeader = ({ title, subtitle, centered = false }) => (
  <div className={`mb-12 ${centered ? 'text-center' : ''}`}>
    <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 mb-4">{title}</h2>
    <p className="text-gray-500 text-lg font-light tracking-wide">{subtitle}</p>
    <div className={`h-1.5 w-24 bg-gradient-to-r from-amber-400 to-orange-500 mt-6 rounded-full ${centered ? 'mx-auto' : ''}`}></div>
  </div>
);

// --- NEW ENHANCED ORDERS COMPONENT ---



// --- Main App ---

export default function App() {
  // Hooks
  const navigate = useNavigate(); // Added navigate hook
  const { toggleCart } = useCart();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showMenuPage, setShowMenuPage] = useState(false);

  const [scrolled, setScrolled] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [activeFaq, setActiveFaq] = useState(null);
  const scrollRef = useRef(null);

  // State for fetched menu items
  const [menuItems, setMenuItems] = useState([]);

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Fetch Food Items from Database
    const fetchFoods = async () => {
      try {
        // Use the centralized api service
        // It's configured with baseURL: '/api/v1', so this becomes '/api/v1/food'
        const response = await api.get('/food');

        // Axios returns the data directly in response.data
        const rawData = response.data;

        // Map MongoDB schema to UI Schema
        // DB: title, imageUrl, price, description, rating
        // UI: name, image, price, desc, rating
        const mappedData = rawData.map(item => ({
          id: item._id,
          name: item.title,
          image: item.imageUrl, // Assuming this is a valid path string or URL
          price: item.price,
          rating: item.rating,
          desc: item.description,
          restaurant: item.restaurant
        }));
        setMenuItems(mappedData);
      } catch (error) {
        console.error("Error fetching menu items:", error);
      }
    };

    fetchFoods();

    if (!document.querySelector('script[src*="tailwindcss.com"]')) {
      const script = document.createElement('script');
      script.src = "https://cdn.tailwindcss.com";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const handleMouseMove = (e) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20
      });
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    if (toastMsg) {
      const timer = setTimeout(() => setToastMsg(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMsg]);

  const addToCart = (e, item) => {
    e.stopPropagation();
    setCartCount(prev => prev + 1);
    setToastMsg(`Added ${item ? item.name : 'Item'} to cart! 🛒`);
    setSelectedItem(null);
  };

  const scrollToSection = (id) => {
    setIsMenuOpen(false);
    setShowMenuPage(false);
    setShowOrdersPage(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollMenu = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id);
  };

  const handleLogout = () => {
    // Clear user session data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cart'); // Optional: clear cart on logout
    // Redirect to home page
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 overflow-x-hidden">
      <style>{styles}</style>

      {/* --- Toast Notification --- */}
      {toastMsg && (
        <div className="fixed top-24 right-4 z-[60] bg-gray-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-slide-in-right">
          <div className="bg-green-500 rounded-full p-1"><Plus className="w-4 h-4 text-white" /></div>
          <span className="font-medium">{toastMsg}</span>
        </div>
      )}

      {/* --- Sticky Header --- */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-lg py-3' : 'bg-transparent py-6'
          }`}
      >
        <div className="container mx-auto px-4 md:px-8 flex justify-between items-center">
          <div
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            {/* Logo Image */}
            <img src={logoImg} alt="Daiz Delivery" className="w-10 h-10 rounded-xl shadow-lg shadow-orange-500/30 transform group-hover:rotate-12 transition-transform duration-300" />

            <span className="text-xl md:text-2xl font-bold tracking-tight text-gray-800">
              Daiz <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">Delivery</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-10">
            {['Home', 'Menu', 'Offers', 'Reviews', 'FAQ'].map((item) => (
              <button
                key={item}
                onClick={() => {
                  if (item === 'Menu') {
                    navigate('/menu', { state: { from: '/customer' } });
                  } else {
                    scrollToSection(item.toLowerCase());
                  }
                }}
                className="text-gray-600 hover:text-orange-600 font-medium transition-colors text-sm uppercase tracking-wide"
              >
                {item}
              </button>
            ))}
            <button
              onClick={() => navigate('/orders')}
              className="text-gray-600 hover:text-orange-600 font-medium transition-colors text-sm uppercase tracking-wide flex items-center gap-1"
            >
              Orders
            </button>
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <button
              onClick={toggleCart}
              className="relative p-2.5 bg-gray-50 hover:bg-orange-50 rounded-full transition-colors group"
              title="Cart"
            >
              <ShoppingBag className="w-5 h-5 text-gray-600 group-hover:text-orange-600" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full shadow-md">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={handleLogout}
              className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-600 rounded-full transition-all font-medium text-sm group"
              title="Logout"
            >
              <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
              <span>Logout</span>
            </button>

            <button
              className="md:hidden p-2 text-gray-800 hover:bg-gray-100 rounded-full"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* --- Mobile Menu --- */}
      <div className={`fixed inset-0 z-40 bg-white transform transition-transform duration-300 ease-in-out md:hidden ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className={`pt-28 px-8 flex flex-col gap-8 h-full`}>
          {['Home', 'Menu', 'Offers', 'Reviews', 'FAQ'].map((item, idx) => (
            <button
              key={item}
              onClick={() => {
                if (item === 'Menu') {
                  navigate('/menu', { state: { from: '/customer' } });
                  setIsMenuOpen(false);
                } else {
                  scrollToSection(item.toLowerCase());
                }
              }}
              className="text-3xl font-serif font-bold text-gray-900 text-left hover:text-orange-500 transition-colors"
              style={{ transitionDelay: `${idx * 50}ms` }}
            >
              {item}
            </button>
          ))}
          <button
            onClick={() => { navigate('/orders'); setIsMenuOpen(false); }}
            className="text-3xl font-serif font-bold text-gray-900 text-left hover:text-orange-500 transition-colors"
          >
            Orders
          </button>

          <button
            onClick={() => { handleLogout(); setIsMenuOpen(false); }}
            className="text-3xl font-serif font-bold text-red-500 text-left hover:text-red-600 transition-colors flex items-center gap-3 mt-4"
          >
            Logout <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* --- Hero Section --- */}
      <section id="home" className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-gradient-to-b from-orange-50/50 to-white">
        {/* Dynamic Background Elements */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-amber-200/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-orange-200/20 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3 pointer-events-none"></div>

        <div className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-white border border-orange-100 px-4 py-1.5 rounded-full text-sm font-semibold text-orange-600 mb-8 shadow-sm hover:shadow-md transition-shadow cursor-default animate-fade-in-up">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                </span>
                Avg Delivery Time: 28 mins
              </div>

              <h1 className="text-5xl md:text-7xl font-serif font-black leading-[1.1] mb-8 text-gray-900 tracking-tight">
                Authentic <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600">
                  Kerala Flavors
                </span>
              </h1>

              <p className="text-xl text-gray-600 mb-10 max-w-lg mx-auto lg:mx-0 leading-relaxed font-light">
                Experience the rich culinary heritage of God's Own Country. From spicy Fish Curry to the grand Sadhya, we bring tradition to your table.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button
                  onClick={() => scrollToSection('menu')}
                  className="px-10 py-5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-full font-bold shadow-xl shadow-orange-500/30 transition-all transform hover:-translate-y-1 hover:scale-105 flex items-center justify-center gap-2 group"
                >
                  Order Now
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="px-10 py-5 bg-white border border-gray-200 hover:border-orange-200 text-gray-700 hover:text-orange-600 rounded-full font-bold shadow-sm hover:shadow-lg transition-all flex items-center justify-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">▶</div>
                  Watch Story
                </button>
              </div>

              <div className="mt-16 flex items-center justify-center lg:justify-start gap-8 md:gap-12 border-t border-gray-100 pt-8 opacity-80">
                {[
                  { val: '30m', label: 'Delivery' },
                  { val: '50k+', label: 'Happy Eaters' },
                  { val: '4.9', label: 'App Rating' }
                ].map((stat, i) => (
                  <div key={i}>
                    <h3 className="text-3xl font-bold text-gray-900">{stat.val}</h3>
                    <p className="text-sm font-medium text-gray-400 uppercase tracking-wider">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Hero Image */}
            <div
              className="flex-1 relative w-full max-w-[550px] lg:max-w-none perspective-1000 flex items-center justify-center"
              style={{
                transform: `perspective(1000px) rotateX(${mousePos.y * 0.5}deg) rotateY(${mousePos.x * 0.5}deg)`,
                transition: 'transform 0.1s ease-out'
              }}
            >
              {/* Decorative Yellow Circles Background */}
              <div className="absolute top-10 -left-20 w-32 h-32 bg-amber-300/60 rounded-full blur-3xl animate-float"></div>
              <div className="absolute bottom-20 -right-16 w-40 h-40 bg-yellow-300/50 rounded-full blur-3xl animate-float" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute top-1/2 -right-12 w-28 h-28 bg-amber-400/40 rounded-full blur-2xl animate-float" style={{ animationDelay: '1s' }}></div>

              <div className="relative z-10">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/30 to-orange-400/20 rounded-full transform translate-x-6 translate-y-6 -z-10 blur-xl"></div>
                <img
                  src={IMAGES.hero}
                  alt="Kerala Feast"
                  className="w-full max-w-[500px] h-auto object-contain drop-shadow-2xl animate-float"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- Menu Section with Fetched Data --- */}
      <RevealSection className="py-24 bg-gray-50/50" id="menu">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12">
            <SectionHeader title="Popular Menu" subtitle="Hand-picked favorites just for you" />
            <div className="flex gap-3 mb-6">
              <button onClick={() => scrollMenu('left')} className="p-4 bg-white hover:bg-orange-500 hover:text-white rounded-full shadow-md hover:shadow-lg transition-all border border-gray-100">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => scrollMenu('right')} className="p-4 bg-white hover:bg-orange-500 hover:text-white rounded-full shadow-md hover:shadow-lg transition-all border border-gray-100">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex gap-8 overflow-x-auto pb-12 pt-4 px-2 scrollbar-hide snap-x"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {/* RENDERING FETCHED MENU ITEMS INSTEAD OF STATIC CATEGORIES */}
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="min-w-[280px] md:min-w-[320px] bg-white rounded-[2rem] p-5 shadow-lg shadow-gray-200/50 hover:shadow-2xl hover:shadow-orange-100/50 transition-all duration-500 group cursor-pointer snap-start relative top-0 hover:-top-2"
                onClick={() => setSelectedItem(item)}
              >
                <div className="relative mb-6 overflow-hidden rounded-[1.5rem] h-56">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors z-10"></div>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/300x200?text=Food+Image";
                    }}
                  />
                  <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-bold shadow-sm">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {item.rating}
                  </div>
                </div>

                <div className="px-2">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 font-serif">{item.name}</h3>
                  <p className="text-gray-500 text-sm mb-6 line-clamp-2">{item.desc}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Price</span>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-gray-900">₹{item.price}</span>
                        <span className="text-sm text-gray-300 line-through decoration-2">₹{item.price + 50}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => addToCart(e, item)}
                      className="w-12 h-12 bg-gray-900 hover:bg-orange-500 rounded-full flex items-center justify-center text-white transition-colors shadow-lg shadow-gray-900/20 hover:shadow-orange-500/30 group-hover:scale-110"
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* --- Offers Section --- */}
      <RevealSection className="py-24 bg-white" id="offers">
        <div className="container mx-auto px-4 md:px-8">
          <SectionHeader title="Exclusive Offers" subtitle="Because you deserve a treat" centered />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {OFFERS.map((offer) => (
              <div key={offer.id} className={`rounded-[2rem] p-8 flex items-center justify-between relative overflow-hidden group hover:-translate-y-2 transition-transform duration-500 cursor-pointer border border-gray-100 shadow-sm hover:shadow-xl`}>
                <div className={`absolute inset-0 opacity-10 ${offer.bg} transition-opacity group-hover:opacity-20`}></div>
                <div className="relative z-10 flex-1 pr-4">
                  <div className={`inline-flex items-center gap-1 ${offer.text} ${offer.bg} bg-opacity-20 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider mb-4`}>
                    <offer.icon className="w-3 h-3" /> Limited Deal
                  </div>
                  <h3 className="text-2xl font-black text-gray-900 mb-2 leading-tight">{offer.title}</h3>
                  <p className="text-gray-600 text-sm mb-6 font-medium">{offer.desc}</p>
                  <div className="inline-block border-2 border-dashed border-gray-300 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl font-mono font-bold text-gray-700 text-sm group-hover:border-orange-300 group-hover:text-orange-600 transition-colors">
                    Code: {offer.code}
                  </div>
                </div>
                <div className="relative w-28 h-28 flex-shrink-0 flex items-center justify-center">
                  <div className={`absolute inset-0 ${offer.bg} rounded-full blur-2xl opacity-40 group-hover:opacity-60 transition-opacity`}></div>
                  <offer.icon className={`w-16 h-16 ${offer.text} opacity-80 transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* --- How It Works --- */}
      <div className="py-24 bg-[#F5F5F5] text-white relative overflow-hidden">
        {/* Abstract shapes */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px]"></div>

        <RevealSection className="container mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900">Simple Steps</h2>
            <p className="text-gray-500 text-lg">Your food journey in 3 easy steps</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-300 border-t border-dashed border-gray-400 z-0"></div>

            {[
              {
                title: "Select Location",
                desc: "Choose your current location to see nearby restaurants.",
                svg: (
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <path d="M 50 10 C 40 25 30 40 30 50 C 30 65 40 78 50 85 C 60 78 70 65 70 50 C 70 40 60 25 50 10 Z" fill="none" stroke="#FF6B6B" strokeWidth="2" />
                    <circle cx="50" cy="48" r="12" fill="none" stroke="#FF6B6B" strokeWidth="2" />
                    <line x1="45" y1="40" x2="45" y2="56" stroke="#FF6B6B" strokeWidth="1.5" />
                    <line x1="50" y1="40" x2="50" y2="56" stroke="#FF6B6B" strokeWidth="1.5" />
                    <line x1="55" y1="40" x2="55" y2="56" stroke="#FF6B6B" strokeWidth="1.5" />
                    <circle cx="50" cy="65" r="1.5" fill="#FF6B6B" />
                  </svg>
                )
              },
              {
                title: "Choose Order",
                desc: "Browse through our extensive menu of Kerala delicacies.",
                svg: (
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <rect x="25" y="15" width="50" height="60" rx="3" fill="none" stroke="#FFD54F" strokeWidth="2.5" />
                    <line x1="32" y1="28" x2="68" y2="28" stroke="#FFD54F" strokeWidth="1.5" />
                    <line x1="32" y1="38" x2="68" y2="38" stroke="#FFD54F" strokeWidth="1.5" />
                    <line x1="32" y1="48" x2="68" y2="48" stroke="#FFD54F" strokeWidth="1.5" />
                    <line x1="32" y1="58" x2="52" y2="58" stroke="#FFD54F" strokeWidth="1.5" />
                    <path d="M 58 55 L 62 60 L 70 50" stroke="#FFD54F" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )
              },
              {
                title: "Fast Delivery",
                desc: "Get your food delivered hot and fresh in under 45 mins.",
                svg: (
                  <svg viewBox="0 0 100 100" className="w-full h-full animate-pulse-scale" style={{ animationDuration: '2.5s' }}>
                    <rect x="30" y="35" width="40" height="35" rx="2" fill="none" stroke="#FF8C42" strokeWidth="2.5" />
                    <line x1="30" y1="35" x2="25" y2="25" stroke="#FF8C42" strokeWidth="2" />
                    <line x1="70" y1="35" x2="75" y2="25" stroke="#FF8C42" strokeWidth="2" />
                    <line x1="50" y1="35" x2="50" y2="70" stroke="#FF8C42" strokeWidth="1.5" />
                    <line x1="20" y1="48" x2="28" y2="48" stroke="#FF8C42" strokeWidth="2" opacity="0.7" />
                    <line x1="15" y1="55" x2="28" y2="55" stroke="#FF8C42" strokeWidth="2" opacity="0.7" />
                    <circle cx="50" cy="52" r="6" fill="none" stroke="#FF8C42" strokeWidth="1.5" />
                    <line x1="50" y1="48" x2="50" y2="52" stroke="#FF8C42" strokeWidth="1.5" />
                    <line x1="50" y1="52" x2="54" y2="52" stroke="#FF8C42" strokeWidth="1.5" />
                  </svg>
                )
              }
            ].map((step, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center text-center group">
                <div className="relative mb-8">
                  <div className="absolute inset-0 w-32 h-32 bg-gradient-to-br from-amber-100 to-orange-100 rounded-full blur-sm opacity-60 group-hover:opacity-80 transition-opacity"></div>
                  <div className="w-32 h-32 bg-white border-4 border-gray-200 rounded-full flex items-center justify-center mb-0 group-hover:border-orange-500 group-hover:bg-orange-50 transition-all duration-500 shadow-xl relative overflow-hidden z-10">
                    <div className="absolute inset-0 bg-orange-500/10 scale-0 group-hover:scale-100 rounded-full transition-transform duration-500"></div>
                    <div className="w-24 h-24 group-hover:scale-110 transition-transform duration-500">
                      {step.svg}
                    </div>
                  </div>
                  <div className="absolute -top-2 -right-2 w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                    {idx + 1}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">{step.title}</h3>
                <p className="text-gray-500 max-w-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>

      {/* --- Reviews --- */}
      <RevealSection className="py-24 bg-gradient-to-b from-orange-50/50 to-white" id="reviews">
        <div className="container mx-auto px-4 md:px-8">
          <SectionHeader title="Customer Love" subtitle="Don't just take our word for it" centered />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {REVIEWS.map((review) => (
              <div key={review.id} className="bg-white p-10 rounded-[2.5rem] shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border border-gray-100 relative group">
                <div className="absolute top-10 right-10 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="currentColor" className="text-orange-500">
                    <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V11C14.017 11.5523 13.5693 12 13.017 12H12.017V5H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM5.0166 21L5.0166 18C5.0166 16.8954 5.91203 16 7.0166 16H10.0166C10.5689 16 11.0166 15.5523 11.0166 15V9C11.0166 8.44772 10.5689 8 10.0166 8H6.0166C5.46432 8 5.0166 8.44772 5.0166 9V11C5.0166 11.5523 4.56889 12 4.0166 12H3.0166V5H13.0166V15C13.0166 18.3137 10.3303 21 7.0166 21H5.0166Z" />
                  </svg>
                </div>

                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(review.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`}
                    />
                  ))}
                </div>
                <p className="text-gray-600 mb-8 relative z-10 italic leading-relaxed text-lg font-light">"{review.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center font-bold text-gray-600 shadow-inner">
                    {review.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{review.author}</h4>
                    <p className="text-xs text-orange-500 font-bold uppercase tracking-wide">Verified</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* --- ADDED: FAQ Section --- */}
      <RevealSection className="py-24 bg-white" id="faq">
        <div className="container mx-auto px-4 md:px-8 max-w-4xl">
          <SectionHeader title="Frequently Asked Questions" subtitle="Everything you need to know" centered />

          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div
                key={faq.id}
                className={`border border-gray-200 rounded-2xl overflow-hidden transition-all duration-300 ${activeFaq === faq.id ? 'shadow-lg bg-orange-50/30 border-orange-200' : 'hover:bg-gray-50'}`}
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full flex items-center justify-between p-6 text-left"
                >
                  <span className={`font-bold text-lg ${activeFaq === faq.id ? 'text-orange-600' : 'text-gray-800'}`}>
                    {faq.question}
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${activeFaq === faq.id ? 'rotate-180 text-orange-600' : 'text-gray-400'}`} />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-in-out ${activeFaq === faq.id ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="px-6 pb-6 text-gray-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* --- Footer --- */}
      <footer className="bg-orange-100/60 backdrop-blur-sm text-orange-900 py-12 border-t-4 border-orange-400">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
                  <span className="font-bold text-white text-sm">F</span>
                </div>
                <span className="text-lg font-bold text-orange-900">FoodDelivery</span>
              </div>
              <p className="text-sm text-orange-700/80">Fast delivery, authentic Kerala cuisine.</p>
            </div>

            <div>
              <h4 className="font-bold text-sm mb-3 text-orange-900 uppercase tracking-wide">Quick Links</h4>
              <ul className="space-y-2 text-sm text-orange-700/80">
                {['About', 'Menu', 'Offers', 'Contact'].map(item => (
                  <li key={item}><a href="#" className="hover:text-orange-600 transition-colors duration-300">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-sm mb-3 text-orange-900 uppercase tracking-wide">Follow Us</h4>
              <div className="flex gap-3">
                {['Facebook', 'Twitter', 'Instagram'].map(item => (
                  <a key={item} href="#" className="w-9 h-9 bg-orange-200/60 rounded-full flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors duration-300 text-xs font-bold border border-orange-300">
                    {item.charAt(0)}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-orange-200/50 pt-6 text-center text-sm text-orange-700/70">
            <p>&copy; 2025 FoodDelivery. Made with <Heart className="w-3 h-3 text-red-500 fill-red-500 inline animate-pulse" /> in Kerala</p>
          </div>
        </div>
      </footer>

      {/* --- Modals --- */}

      {/* Quick View Modal - Updated to use dynamic item data */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-fade-in" onClick={() => setSelectedItem(null)}>
          <div className="bg-white rounded-[2.5rem] overflow-hidden w-full max-w-2xl shadow-2xl animate-scale-up grid grid-cols-1 md:grid-cols-2" onClick={e => e.stopPropagation()}>
            <div className="h-64 md:h-auto relative">
              <img src={selectedItem.image} alt={selectedItem.name} className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6 md:hidden">
                <h2 className="text-white text-3xl font-bold font-serif">{selectedItem.name}</h2>
              </div>
            </div>
            <div className="p-8 flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold font-serif text-gray-900 hidden md:block">{selectedItem.name}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold uppercase">Veg</span>
                    <span className="flex items-center gap-1 text-amber-500 text-sm font-bold"><Star className="w-4 h-4 fill-amber-500" /> {selectedItem.rating}</span>
                  </div>
                </div>
                <button onClick={() => setSelectedItem(null)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X className="w-5 h-5" /></button>
              </div>

              <p className="text-gray-600 mb-8 leading-relaxed">{selectedItem.desc} Prepared with traditional spices and authentic methods.</p>

              <div className="mt-auto">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl font-black text-gray-900">₹{selectedItem.price}</span>
                  <div className="flex items-center gap-3 bg-gray-100 rounded-full p-1">
                    <button className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-orange-100"><Minus className="w-4 h-4" /></button>
                    <span className="font-bold w-4 text-center">1</span>
                    <button className="w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-orange-100"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Page Modal Overlay */}
      {showMenuPage && (
        <div className="fixed inset-0 z-[90] bg-white overflow-y-auto">
          <button
            onClick={() => setShowMenuPage(false)}
            className="fixed top-6 right-6 z-[95] p-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors shadow-lg"
          >
            <X className="w-6 h-6" />
          </button>
          <MenuComponent />
        </div>
      )}

      {/* Orders Page Modal Overlay (NEW) */}


    </div>
  );
}