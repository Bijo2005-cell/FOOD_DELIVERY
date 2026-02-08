import React, { useState, useEffect } from 'react';
import { ShoppingCart, Star, Filter, Plus, X, Minus, Loader, ArrowLeft } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../services/api';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400..700;1,400..700&family=Roboto:wght@100..900&display=swap');
  :root { --heading-font: 'Lora', serif; --body-font: 'Roboto', sans-serif; --primary-orange: #ea580c; }
  body { font-family: var(--body-font); background-color: #f8fafc; }
  .font-serif { font-family: var(--heading-font) !important; }
  .active-pill { background-color: var(--primary-orange); color: white; box-shadow: 0 4px 12px rgba(234, 88, 12, 0.3); }
  .inactive-pill { background-color: white; color: #4b5563; border: 1px solid #e2e8f0; }
  .modal-overlay { background-color: rgba(0, 0, 0, 0.6); backdrop-filter: blur(4px); }
  .scrollbar-hide::-webkit-scrollbar { display: none; }
`;

const RESTAURANTS = ["All Restaurants", "Farmyard Restaurant", "Safair Restaurant", "Hotel Annapoorna (Veg)", "Palco Hotel & Bakery", "Malabar Manthi House", "Chicking"];
const CATEGORIES = ["All", "Breakfast", "Meals", "Veg", "Non-Veg", "Snacks"];

const Menu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuItems, setMenuItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeRestaurant, setActiveRestaurant] = useState("All Restaurants");
  const [selectedItem, setSelectedItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [cartCount, setCartCount] = useState(0);

  // --- Helper: Get User ID from Token (Optional, backend uses token) ---
  const getUserId = () => {
    // We strictly use the token now, but if you need user details for UI:
    const userString = localStorage.getItem('user');
    if (!userString) return null;
    try {
      const user = JSON.parse(userString);
      return user._id || user.id;
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    const fetchFood = async () => {
      try {
        // Use api service
        const response = await api.get('/food');
        setMenuItems(response.data);
        setFilteredItems(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching food:", error);
        setLoading(false);
      }
    };

    // Fetch Cart Count from Database
    const fetchCartCount = async () => {
      try {
        // Use api service - Backend uses token to identify user
        const res = await api.get('/cart');
        // Check if items array exists
        setCartCount(res.data.items ? res.data.items.length : 0);
      } catch (err) {
        console.error("Error fetching cart", err);
        // Don't crash on cart error (e.g. 404 if no cart yet)
        setCartCount(0);
      }
    };

    fetchFood();
    fetchCartCount();
  }, []);

  useEffect(() => {
    let result = menuItems;
    if (activeCategory !== "All") result = result.filter(item => item.category === activeCategory || item.type === activeCategory);
    if (activeRestaurant !== "All Restaurants") result = result.filter(item => item.restaurant === activeRestaurant);
    setFilteredItems(result);
  }, [activeCategory, activeRestaurant, menuItems]);

  const openModal = (item) => { setSelectedItem(item); setQty(1); document.body.style.overflow = 'hidden'; };
  const closeModal = () => { setSelectedItem(null); document.body.style.overflow = 'auto'; };

  // --- ADD TO CART FUNCTION ---
  const handleAddToCart = async () => {
    // Check for login token
    const token = localStorage.getItem('token');

    if (!token) {
      toast.error("Please login to add items to cart");
      navigate('/login');
      return;
    }

    try {
      // Use api service - Backend extracts userId from token
      const response = await api.post('/cart/add', {
        foodId: selectedItem._id,
        quantity: qty
      });

      // axios returns response.data directly
      const data = response.data;
      setCartCount(data.items.length);
      toast.success("Added to cart!");
      closeModal();

    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error(error.response?.data?.message || "Failed to add item");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader className="animate-spin text-orange-600 w-10 h-10" /></div>;

  return (
    <div className="min-h-screen pb-20 bg-gray-50">
      <style>{styles}</style>
      <div className="bg-white pb-24 pt-10 px-4 shadow-sm relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex justify-between items-center relative z-10">
          <div>
            <button onClick={() => {
              if (location.state?.from) {
                navigate(location.state.from);
              } else {
                // Fallback smart navigation
                const user = localStorage.getItem('user');
                if (user) {
                  navigate('/customer');
                } else {
                  navigate('/');
                }
              }
            }} className="mb-4 bg-white/50 p-2 rounded-full hover:bg-white transition-colors">
              <ArrowLeft className="text-orange-600 w-6 h-6" />
            </button>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-orange-600 mb-2">Delicious Menu</h1>
            <p className="text-orange-500/80 font-medium">Order your favorites from Kerala's finest.</p>
          </div>
          <div onClick={() => navigate('/cart')} className="relative bg-orange-600 p-3 rounded-full shadow-lg cursor-pointer hover:bg-orange-700 transition transform hover:scale-105">
            <ShoppingCart className="text-white w-6 h-6" />
            {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white">{cartCount}</span>}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="bg-white rounded-xl shadow-md p-4 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="flex overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide space-x-2">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-6 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${activeCategory === cat ? 'active-pill' : 'inactive-pill'}`}>{cat}</button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Filter className="absolute left-3 top-3 h-4 w-4 text-orange-500" />
              <select value={activeRestaurant} onChange={(e) => setActiveRestaurant(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm bg-gray-50">
                {RESTAURANTS.map((rest) => <option key={rest} value={rest}>{rest}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <div key={item._id} onClick={() => openModal(item)} className="group bg-white rounded-3xl p-4 shadow-sm hover:shadow-xl transition-all cursor-pointer border border-gray-100 flex flex-col relative">
              <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-4">
                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute top-2 right-2 bg-white/95 px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm text-xs font-bold text-gray-800"><Star className="w-3 h-3 text-orange-500 fill-orange-500" />{item.rating || 4.5}</div>
              </div>
              <div className="flex flex-col flex-grow">
                <p className="text-xs font-bold text-orange-600 mb-1 uppercase tracking-wider">{item.restaurant || "Unknown Restaurant"}</p>
                <h3 className="font-serif text-lg font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-xs text-gray-500 mb-3 line-clamp-2">{item.description}</p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="text-xl font-bold text-gray-900">₹{item.price}</span>
                  <button className="h-10 w-10 bg-gray-900 rounded-full flex items-center justify-center text-white shadow-lg group-hover:bg-orange-600 transition-colors"><Plus className="w-5 h-5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay" onClick={closeModal}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden relative flex flex-col md:flex-row" onClick={(e) => e.stopPropagation()}>
            <button onClick={closeModal} className="absolute top-4 right-4 z-20 bg-white/80 p-2 rounded-full hover:bg-gray-100"><X className="w-5 h-5 text-gray-600" /></button>
            <div className="w-full md:w-1/2 h-64 md:h-auto relative">
              <img src={selectedItem.imageUrl} alt={selectedItem.title} className="w-full h-full object-cover" />
            </div>
            <div className="w-full md:w-1/2 p-8 flex flex-col justify-center">
              <h2 className="text-3xl font-serif font-bold text-gray-900 mb-2">{selectedItem.title}</h2>
              <p className="text-gray-600 leading-relaxed mb-6">{selectedItem.description}</p>
              <div className="flex items-center justify-between mb-8 border-t border-b border-gray-100 py-6">
                <div className="text-4xl font-bold text-gray-900">₹{selectedItem.price * qty}</div>
                <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))}><Minus className="w-4 h-4" /></button>
                  <span className="font-bold text-lg w-4 text-center">{qty}</span>
                  <button onClick={() => setQty(q => q + 1)}><Plus className="w-4 h-4" /></button>
                </div>
              </div>
              <button className="w-full bg-gray-900 hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3" onClick={handleAddToCart}>
                <ShoppingCart className="w-5 h-5" /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Menu;