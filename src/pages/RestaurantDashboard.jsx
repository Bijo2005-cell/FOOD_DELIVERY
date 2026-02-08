import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChefHat, Package, TrendingUp, DollarSign, Clock,
  Menu as MenuIcon, LayoutDashboard, Settings,
  Bell, Search, Power, PlusCircle, ShoppingBag,
  Printer, Star, AlertTriangle, Download, Calendar,
  CreditCard, Wallet, User, Mail, MapPin
} from 'lucide-react';
import { toast } from 'sonner';
import api from '@/services/api';
// --- INTERNAL UI COMPONENTS (Fixes "Failed to resolve import" errors) ---

const Card = ({ className, children }) => (
  <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`}>{children}</div>
);
const CardHeader = ({ className, children }) => (
  <div className={`flex flex-col space-y-1.5 p-6 ${className}`}>{children}</div>
);
const CardTitle = ({ className, children }) => (
  <h3 className={`font-semibold leading-none tracking-tight ${className}`}>{children}</h3>
);
const CardContent = ({ className, children }) => (
  <div className={`p-6 pt-0 ${className}`}>{children}</div>
);

const Button = ({ className, variant = "default", size = "default", children, ...props }) => {
  const variants = {
    default: "bg-slate-900 text-white hover:bg-slate-800",
    outline: "border border-slate-200 bg-white hover:bg-slate-100 text-slate-900",
    ghost: "hover:bg-slate-100 hover:text-slate-900",
  };
  const sizes = { default: "h-10 px-4 py-2", sm: "h-9 rounded-md px-3", icon: "h-10 w-10" };
  return (
    <button className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const Badge = ({ className, variant = "default", children }) => {
  const variants = {
    default: "border-transparent bg-slate-900 text-slate-50",
    secondary: "border-transparent bg-slate-100 text-slate-900",
    outline: "text-slate-950 border-slate-200 border",
  };
  return (
    <div className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none ${variants[variant]} ${className}`}>
      {children}
    </div>
  );
};

const Input = ({ className, ...props }) => (
  <input className={`flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />
);

const Label = ({ className, children, ...props }) => (
  <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`} {...props}>{children}</label>
);

// This was the missing component causing your specific error
const Textarea = ({ className, ...props }) => (
  <textarea className={`flex min-h-[80px] w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`} {...props} />
);

const Switch = ({ checked, onCheckedChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onCheckedChange(!checked)}
    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${checked ? 'bg-green-600' : 'bg-slate-200'}`}
  >
    <span className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

// --- DASHBOARD SUB-COMPONENTS ---

const RevenueChart = ({ data }) => {
  // Normalize data for chart height (max value = 100% height)
  const maxVal = Math.max(...(data || [0]), 1);

  return (
    <div className="h-48 flex items-end justify-between gap-2 pt-8 px-2">
      {(data || [0, 0, 0, 0, 0, 0, 0]).map((val, i) => (
        <div key={i} className="w-full flex flex-col items-center gap-2 group cursor-pointer">
          <div className="relative w-full h-full bg-slate-50 rounded-t-lg overflow-hidden flex items-end">
            {/* Tooltip */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
              ₹{val}
            </div>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(val / maxVal) * 100}%` }}
              transition={{ duration: 0.8, delay: i * 0.1 }}
              className="w-full bg-orange-500 opacity-80 group-hover:opacity-100 transition-all rounded-t-lg"
            />
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
          </span>
        </div>
      ))}
    </div>
  );
};

// --- MOCK DATA ---
const MENU_ITEMS = [
  { id: 1, name: "Sadhya Royal", price: 210, stock: true, image: "../assests/Sadhya.jpg", orders: 42 },
  { id: 2, name: "Masala Dosa", price: 80, stock: true, image: "../assests/Masala Dosa.jpg", orders: 38 },
  { id: 3, name: "Puttu & Kadala", price: 90, stock: false, image: "../assests/Puttu & Kadala.jpg", orders: 25 },
  { id: 4, name: "Veg Meals", price: 120, stock: true, image: "../assests/kerala-meals", orders: 30 },
];

const ACTIVE_ORDERS = [
  { id: 'ORD-4421', items: ['2x Sadhya Royal', '1x Masala Dosa'], total: 500, status: 'new', time: '2 mins ago', customer: 'Rahul K.' },
  { id: 'ORD-4420', items: ['1x Veg Meals'], total: 120, status: 'preparing', time: '12 mins ago', customer: 'Anjali M.' },
  { id: 'ORD-4419', items: ['3x Masala Dosa'], total: 240, status: 'ready', time: '25 mins ago', customer: 'Vishnu P.' },
];

const PAST_ORDERS = [
  { id: 'ORD-4418', date: 'Oct 24, 2023', customer: 'Arun Kumar', items: '2x Biryani', amount: 360, status: 'Completed' },
  { id: 'ORD-4417', date: 'Oct 24, 2023', customer: 'Sarah J.', items: '1x Sadhya', amount: 210, status: 'Completed' },
  { id: 'ORD-4416', date: 'Oct 23, 2023', customer: 'Manu P.', items: '4x Dosa', amount: 320, status: 'Cancelled' },
];

const TRANSACTIONS = [
  { id: 'TXN-9981', date: 'Today, 10:00 AM', type: 'Payout', amount: 12400, status: 'Processed' },
  { id: 'TXN-9980', date: 'Yesterday', type: 'Order Revenue', amount: 4500, status: 'Credited' },
];

const RestaurantDashboard = () => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(true);
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  // Initial state matches backend structure
  const [stats, setStats] = useState({
    revenue: 0,
    totalOrders: 0,
    liveOrders: 0,
    rating: 0,
    weeklyRevenue: [0, 0, 0, 0, 0, 0, 0],
    totalWeeklyRevenue: 0,
    topItems: []
  });

  const [settings, setSettings] = useState({
    name: "Hotel Annapoorna",
    desc: "Authentic Kerala Vegetarian Cuisine since 1995.",
    email: "contact@annapoorna.com",
    phone: "+91 98765 43210",
    address: "Adimali, Idukki, Kerala",
    notifications: true
  });

  // --- FETCH DATA ---
  const fetchData = async () => {
    try {
      const statsRes = await api.get('/restaurants/dashboard/stats');
      if (statsRes.data.success) setStats(statsRes.data.stats);

      const menuRes = await api.get('/restaurants/dashboard/menu');
      setMenu(menuRes.data);

      const ordersRes = await api.get('/restaurants/dashboard/orders');
      setOrders(ordersRes.data);
    } catch (error) {
      console.error("Dashboard Load Error", error);
      toast.error("Failed to load dashboard data");
    }
  };

  useEffect(() => {
    fetchData();
    // Poll every 15 seconds for live updates
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const toggleStock = async (id) => {
    try {
      await api.put(`/restaurants/dashboard/menu/${id}/stock`);
      setMenu(menu.map(item => item._id === id ? { ...item, isAvailable: !item.isAvailable } : item));
      toast.success("Stock status updated");
    } catch (error) {
      toast.error("Update failed");
    }
  };

  // Handlers for Add/Delete Menu items would go here (simplified for now)
  const handleDeleteItem = async (id) => {
    if (!confirm("Are you sure?")) return;
    try {
      await api.delete(`/restaurants/dashboard/menu/${id}`);
      setMenu(menu.filter(i => i._id !== id));
      toast.success("Item deleted");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const advanceOrder = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'placed' ? 'preparing' : currentStatus === 'preparing' ? 'ready' : 'completed';
    try {
      await api.put(`/restaurants/dashboard/orders/${id}/status`, { status: nextStatus });
      setOrders(orders.map(order =>
        order._id === id ? { ...order, status: nextStatus } : order
      ));
      toast.success(`Order marked as ${nextStatus}`);
      fetchData(); // Refresh stats
    } catch (error) {
      toast.error("Status update failed");
    }
  };

  const handlePrintReport = () => {
    toast.success("Generating Report...");
    setTimeout(() => window.print(), 500);
  };

  // --- VIEWS ---

  const DashboardView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Revenue", value: `₹${stats.revenue}`, icon: DollarSign, color: "text-green-600", bg: "bg-green-100" },
          { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag, color: "text-blue-600", bg: "bg-blue-100" },
          { label: "Active Orders", value: stats.liveOrders, icon: Clock, color: "text-orange-600", bg: "bg-orange-100" },
          { label: "Customer Rating", value: stats.rating, icon: Star, color: "text-purple-600", bg: "bg-purple-100" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase">{stat.label}</p>
                <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Package className="w-5 h-5 text-orange-600" /> Live Orders
            </CardTitle>
            <Badge variant="secondary" className="bg-orange-100 text-orange-700">{orders.filter(o => o.status !== 'completed').length} Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <AnimatePresence>
                {orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled' && o.status !== 'delivered').map((order) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={order.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-orange-200 transition-colors"
                  >
                    <div className="mb-3 sm:mb-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-slate-800">{order._id.slice(-6).toUpperCase()}</span>
                        <Badge variant="outline" className={`capitalize ${order.status === 'placed' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                          order.status === 'preparing' ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-green-50 text-green-600 border-green-200'
                          }`}>
                          {order.status}
                        </Badge>
                        <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-sm text-slate-600 font-medium">{order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                      <p className="text-xs text-slate-400 mt-1">Total: ₹{order.totalAmount}</p>
                    </div>
                    <Button
                      onClick={() => advanceOrder(order._id, order.status)}
                      size="sm"
                      className={`min-w-[120px] font-bold ${order.status === 'placed' ? 'bg-blue-600 hover:bg-blue-700' :
                        order.status === 'preparing' ? 'bg-orange-600 hover:bg-orange-700' :
                          'bg-green-600 hover:bg-green-700'
                        }`}
                    >
                      {order.status === 'placed' ? 'Accept' : order.status === 'preparing' ? 'Mark Ready' : 'Hand Over'}
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled' && o.status !== 'delivered').length === 0 && (
                <div className="text-center py-12 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <Package className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p>All caught up! No active orders.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm font-bold text-slate-800 uppercase flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Weekly Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RevenueChart data={stats.weeklyRevenue} />
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-slate-500 text-sm">Total this week</span>
                <span className="text-xl font-bold text-slate-800">₹{stats.totalWeeklyRevenue?.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold">Top Selling Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {stats.topItems && stats.topItems.length > 0 ? (
                stats.topItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="font-bold text-slate-400 text-lg">#{i + 1}</div>
                    {/* Fallback image if item.image is missing */}
                    <img src={item.image || '/placeholder-food.jpg'} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.orders} orders</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center py-4">No sales data yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  const MenuView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Menu Management</h2>
        <Button
          className="bg-orange-600 hover:bg-orange-700 gap-2"
          onClick={() => navigate('/add-food-item')}
        >
          <PlusCircle className="w-4 h-4" /> Add New Item
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {menu.map((item) => (
          <motion.div layout key={item._id}>
            <Card className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden">
              <div className="h-40 w-full relative">
                <img src={item.imageUrl || '/placeholder-food.jpg'} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-3 text-white">
                  <p className="font-bold text-lg">{item.title}</p>
                  <p className="text-sm opacity-90">₹{item.price}</p>
                </div>
                <div className="absolute top-3 right-3">
                  <Switch
                    checked={item.isAvailable}
                    onCheckedChange={() => toggleStock(item._id)}
                  />
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-white bg-black/50 hover:bg-red-600 ml-2 rounded-full" onClick={() => handleDeleteItem(item._id)}>
                    <AlertTriangle className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-4 flex justify-between items-center">
                <span className={`text-sm font-bold flex items-center gap-1 ${item.isAvailable ? 'text-green-600' : 'text-red-500'}`}>
                  {item.isAvailable ? <><div className="w-2 h-2 rounded-full bg-green-600" /> In Stock</> : <><AlertTriangle className="w-3 h-3" /> Out of Stock</>}
                </span>
                <Button variant="ghost" size="sm" className="text-slate-400 hover:text-orange-600">Edit</Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const OrdersView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Order History</h2>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input placeholder="Search orders..." className="pl-9 w-64 bg-white" />
          </div>
          <Button variant="outline" className="gap-2" onClick={fetchData}><Calendar className="w-4 h-4" /> Refresh</Button>
        </div>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-800">{order._id.slice(-6).toUpperCase()}</td>
                  <td className="px-6 py-4 text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-800">Customer</td>
                  <td className="px-6 py-4 text-slate-600">{order.items.length} items</td>
                  <td className="px-6 py-4 font-bold text-slate-800">₹{order.totalAmount}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={order.status === 'completed' || order.status === 'delivered' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
                      <Download className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div >
  );

  const FinanceView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Financial Overview</h2>
        <Button className="bg-slate-900 text-white gap-2">
          <Wallet className="w-4 h-4" /> Request Payout
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm bg-slate-900 text-white">
          <CardContent className="p-6">
            <p className="text-slate-400 text-sm mb-1">Available Balance</p>
            <h3 className="text-3xl font-bold mb-4">₹24,500</h3>
            <div className="flex items-center gap-2 text-sm text-green-400">
              <TrendingUp className="w-4 h-4" /> +12% from last week
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-slate-500 text-sm mb-1">Total Revenue (Oct)</p>
                <h3 className="text-2xl font-bold text-slate-800">₹1,45,200</h3>
              </div>
              <div className="p-2 bg-green-100 rounded-lg"><DollarSign className="w-5 h-5 text-green-600" /></div>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-[75%]" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-slate-500 text-sm mb-1">Pending Settlements</p>
                <h3 className="text-2xl font-bold text-slate-800">₹4,200</h3>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg"><Clock className="w-5 h-5 text-orange-600" /></div>
            </div>
            <Button variant="outline" size="sm" className="w-full">View Details</Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-bold">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {TRANSACTIONS.map((txn, i) => (
              <div key={i} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${txn.type === 'Payout' ? 'bg-slate-100' : 'bg-green-100'}`}>
                    {txn.type === 'Payout' ? <Wallet className="w-4 h-4 text-slate-600" /> : <DollarSign className="w-4 h-4 text-green-600" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{txn.type}</p>
                    <p className="text-xs text-slate-500">{txn.date} • ID: {txn.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${txn.type === 'Payout' ? 'text-slate-800' : 'text-green-600'}`}>
                    {txn.type === 'Payout' ? '-' : '+'}₹{txn.amount}
                  </p>
                  <Badge variant="outline" className="text-[10px] px-1 py-0 h-5 border-slate-200 text-slate-500">{txn.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const SettingsView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl">
      <h2 className="text-2xl font-bold text-slate-800">Restaurant Settings</h2>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><User className="w-4 h-4" /> General Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Restaurant Name</Label>
              <Input value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={settings.desc} onChange={(e) => setSettings({ ...settings, desc: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Address</Label>
            <Input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Bell className="w-4 h-4" /> Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
            <div>
              <p className="font-bold text-slate-800">Email Notifications</p>
              <p className="text-xs text-slate-500">Receive daily summaries and critical alerts.</p>
            </div>
            <Switch checked={settings.notifications} onCheckedChange={(c) => setSettings({ ...settings, notifications: c })} />
          </div>
          <div className="flex justify-end pt-4">
            <Button className="bg-orange-600 hover:bg-orange-700">Save Changes</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 flex print:bg-white">
      {/* Sidebar - Hidden on Print */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed inset-y-0 print:hidden z-20">
        <div className="p-6">
          <div className="flex items-center gap-2 text-xl font-bold text-slate-800">
            <div className="bg-orange-600 p-1.5 rounded-lg text-white"><ChefHat size={20} /></div>
            Partner<span className="text-orange-600">Portal</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'menu', label: 'Menu Items', icon: MenuIcon },
            { id: 'orders', label: 'Order History', icon: Package },
            { id: 'finance', label: 'Finance', icon: DollarSign },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeView === item.id
                ? 'bg-orange-50 text-orange-700'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              toast.success("Logged out successfully");
              navigate('/');
            }}
            className="flex items-center gap-3 text-red-500 text-sm font-medium px-4 py-2 hover:bg-red-50 rounded-lg w-full transition-colors"
          >
            <Power size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 lg:p-8 print:ml-0 print:p-0">

        {/* Header - Hidden on Print */}
        <header className="flex justify-between items-center mb-8 print:hidden">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Welcome, Hotel Annapoorna</h1>
            <p className="text-slate-500">Manage your restaurant operations.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handlePrintReport} variant="outline" className="gap-2 hidden sm:flex">
              <Printer className="w-4 h-4" /> Print Report
            </Button>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-4 py-2 shadow-sm">
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`} />
              <span className="text-sm font-medium text-slate-600 hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
              <Switch checked={isOnline} onCheckedChange={setIsOnline} />
            </div>
            <Button size="icon" variant="outline" className="rounded-full relative">
              <Bell size={18} className="text-slate-600" />
              <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
            </Button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="print:block"
          >
            {activeView === 'dashboard' && <DashboardView />}
            {activeView === 'menu' && <MenuView />}
            {activeView === 'orders' && <OrdersView />}
            {activeView === 'finance' && <FinanceView />}
            {activeView === 'settings' && <SettingsView />}
          </motion.div>
        </AnimatePresence>

        {/* --- PRINT ONLY VIEW --- */}
        <div className="hidden print:block p-8 bg-white">
          <div className="text-center border-b pb-4 mb-6">
            <h1 className="text-3xl font-bold">Hotel Annapoorna - Daily Report</h1>
            <p className="text-gray-500">{new Date().toLocaleDateString()}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div className="border p-4">
              <h3 className="font-bold border-b pb-2 mb-2">Financials</h3>
              <div className="flex justify-between"><span>Revenue:</span> <strong>₹12,450</strong></div>
              <div className="flex justify-between"><span>Total Orders:</span> <strong>48</strong></div>
            </div>
            <div className="border p-4">
              <h3 className="font-bold border-b pb-2 mb-2">Operations</h3>
              <div className="flex justify-between"><span>Avg Prep Time:</span> <strong>18m</strong></div>
              <div className="flex justify-between"><span>Rating:</span> <strong>4.8/5</strong></div>
            </div>
          </div>

          <h3 className="font-bold text-lg mb-4">Completed Orders (Sample)</h3>
          <table className="w-full text-sm border-collapse border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-left">Order ID</th>
                <th className="border p-2 text-left">Items</th>
                <th className="border p-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr><td className="border p-2">ORD-4419</td><td className="border p-2">3x Masala Dosa</td><td className="border p-2 text-right">₹240</td></tr>
              <tr><td className="border p-2">ORD-4418</td><td className="border p-2">1x Biryani</td><td className="border p-2 text-right">₹180</td></tr>
            </tbody>
          </table>
          <div className="mt-8 text-center text-xs text-gray-400">Generated by Daiz Delivery Partner Portal</div>
        </div>
      </main>
    </div>
  );
};

export default RestaurantDashboard;