import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Users, ChefHat, Bike, TrendingUp, DollarSign,
  ShieldCheck, FileText, Printer,
  Search, Bell, Menu, X, PlusCircle, Save, LogOut
} from 'lucide-react';
import { toast } from 'sonner';

// CORRECT IMPORT: Points to services folder
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import api from '../services/api';

// --- COMPONENTS ---

const DetailModal = ({ item, type, onClose }) => {
  if (!item) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-1 hover:bg-slate-100 rounded-full"><X className="w-5 h-5" /></button>
        <div className="mb-4">
          <Badge variant="outline" className="mb-2 uppercase tracking-wide text-xs font-bold">{type} Details</Badge>
          <h2 className="text-2xl font-bold text-slate-800">{item.name || item.title || item.username}</h2>
          <p className="text-slate-500 text-sm">{item.location || item.address || item.email || "No details"}</p>
        </div>

        <div className="space-y-4 bg-slate-50 p-4 rounded-xl mb-4">
          <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
            <span className="text-slate-500">Database ID</span>
            <span className="font-mono text-xs font-semibold text-slate-800">{item._id}</span>
          </div>
          {item.owner && (
            <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
              <span className="text-slate-500">Owner</span>
              <span className="font-semibold text-slate-800">
                {/* Handles if owner is a string (Ravi Pillai) or Object */}
                {typeof item.owner === 'object' ? item.owner.username : item.owner}
              </span>
            </div>
          )}
          {item.revenue && (
            <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
              <span className="text-slate-500">Revenue</span>
              <span className="font-semibold text-emerald-600">{item.revenue}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AddEntityModal = ({ type, onClose, onSave }) => {
  const [formData, setFormData] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative animate-in slide-in-from-bottom-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800">Add New {type}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-500" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === 'Restaurant' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Restaurant Name</label>
                <Input name="name" required placeholder="e.g. Hotel Annapoorna" onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Location</label>
                <Input name="location" required placeholder="e.g. Adimali, 685561" onChange={handleChange} />
              </div>
            </>
          )}

          {type === 'Agent' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Full Name</label>
                <Input name="name" required placeholder="e.g. Arun Kumar" onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Email (Login)</label>
                <Input name="email" type="email" required placeholder="arun@nadan.com" onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Phone</label>
                <Input name="phone" required placeholder="+91..." onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Password</label>
                <Input name="password" type="password" required placeholder="******" onChange={handleChange} />
              </div>
            </>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="flex-1 bg-orange-600 hover:bg-orange-700 text-white gap-2">
              <Save className="w-4 h-4" /> Save
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [activeView, setActiveView] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  // Data State
  const [restaurants, setRestaurants] = useState([]);
  const [agents, setAgents] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
    revenue: 0, activeOrders: 0, restaurantCount: 0, agentCount: 0
  });

  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalType, setModalType] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addType, setAddType] = useState('');

  // --- ANIMATION VARIANTS ---
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // --- API CALLS ---
  const fetchData = async () => {
    try {
      setLoading(true);

      const statsRes = await api.get('/admin-data/stats');
      if (statsRes.data.success) setDashboardStats(statsRes.data.stats);

      const resRes = await api.get('/admin-data/restaurants');
      if (resRes.data.success) {
        setRestaurants(resRes.data.data);
      }

      const agentRes = await api.get('/admin-data/users/delivery');
      if (agentRes.data.success) setAgents(agentRes.data.data);

      const custRes = await api.get('/admin-data/users/customer');
      if (custRes.data.success) setCustomers(custRes.data.data);

    } catch (error) {
      console.error("Failed to fetch admin data", error);
      toast.error("Connection Error: Check console for details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const stats = [
    { label: 'Total Revenue', value: `₹ ${dashboardStats.revenue}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100', trend: 'Live' },
    { label: 'Active Orders', value: dashboardStats.activeOrders, icon: Bike, color: 'text-orange-600', bg: 'bg-orange-100', trend: 'Now' },
    { label: 'Restaurants', value: dashboardStats.restaurantCount, icon: ChefHat, color: 'text-blue-600', bg: 'bg-blue-100', trend: 'Registered' },
    { label: 'Delivery Agents', value: dashboardStats.agentCount, icon: Users, color: 'text-purple-600', bg: 'bg-purple-100', trend: 'Fleet' },
  ];

  const handleViewDetails = (item, type) => {
    setSelectedItem(item);
    setModalType(type);
  };

  const handleAddClick = (type) => {
    setAddType(type);
    setIsAddModalOpen(true);
  };

  // --- UPDATED SAVE FUNCTION ---
  const handleSaveNewEntity = async (formData) => {
    try {
      if (addType === 'Agent') {
        await api.post('/admin-data/agent', formData);
        toast.success("New Agent added!");
        fetchData();
      } else if (addType === 'Restaurant') {
        // NOW ENABLED: Calls the actual API to create a restaurant
        await api.post('/admin-data/restaurant', formData);
        toast.success("New Restaurant added successfully!");
        fetchData();
      }
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Add Error", error);
      toast.error(error.response?.data?.message || "Failed to add entity");
    }
  };

  const handlePrint = () => {
    toast.success("Printing report...");
    setTimeout(() => window.print(), 500);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success("Logged out successfully");
    navigate('/');
  };

  // --- VIEWS ---
  // --- CHART DATA (MOCK & DERIVED) ---
  const revenueData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 5000 },
    { name: 'Apr', revenue: 2780 },
    { name: 'May', revenue: 1890 },
    { name: 'Jun', revenue: 2390 },
    { name: 'Jul', revenue: dashboardStats.revenue || 3490 }, // Use real current val as latest
  ];

  const pieData = [
    { name: 'Restaurants', value: dashboardStats.restaurantCount || 5 },
    { name: 'Agents', value: dashboardStats.agentCount || 3 },
    { name: 'Customers', value: 12 }, // Mock since we don't have total customer count in stats yet
  ];
  const COLORS = ['#ea580c', '#9333ea', '#2563eb']; // Orange, Purple, Blue

  const DashboardCharts = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Revenue Chart */}
      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-800">Revenue Trend (6 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ea580c" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} TICK={{ fill: '$' }} />
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ea580c" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Distribution Chart */}
      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-800">User Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Activity Bar Chart (New) */}
      <Card className="border-none shadow-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-slate-800">Weekly Orders Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { day: 'Mon', orders: 12 }, { day: 'Tue', orders: 19 }, { day: 'Wed', orders: 15 },
                { day: 'Thu', orders: 25 }, { day: 'Fri', orders: 32 }, { day: 'Sat', orders: 45 }, { day: 'Sun', orders: 38 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none' }} />
                <Bar dataKey="orders" fill="#1e293b" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const Overview = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <Badge variant="outline" className="bg-slate-50 text-xs font-normal border-slate-200">{stat.trend}</Badge>
              </div>
              <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
              <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Charts Component */}
      <DashboardCharts />
    </div>
  );

  const TableView = ({ title, data, type, columns, onAdd }) => (
    <Card className="border-none shadow-sm animate-in fade-in duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-4">
          <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
          {onAdd && (
            <Button onClick={onAdd} size="sm" className="h-8 bg-orange-600 hover:bg-orange-700 text-white gap-1 text-xs">
              <PlusCircle className="w-3.5 h-3.5" /> Add New
            </Button>
          )}
        </div>
        <div className="relative hidden sm:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <Input placeholder="Search..." className="pl-9 h-9 w-64 bg-slate-50 border-slate-200" />
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading data...</div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-100">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  {columns.map((col, i) => <th key={i} className="px-4 py-3">{col}</th>)}
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <motion.tbody
                className="divide-y divide-slate-100"
                variants={containerVariants}
                initial="hidden"
                animate="show"
              >
                {data.length === 0 ? (
                  <tr><td colSpan={columns.length + 1} className="p-8 text-center text-slate-400">No records found.</td></tr>
                ) : (
                  data.map((item) => (
                    <motion.tr
                      key={item._id}
                      variants={itemVariants}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {item.name || item.title || item.username}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.location || item.address || item.email}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200">
                          {item.status || item.role || (item.isOpen ? 'Open' : 'Closed')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetails(item, type)} className="text-orange-600 h-8 text-xs font-bold">
                          View
                        </Button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </motion.tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row">
      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 flex flex-col`}>
        <div className="flex-1 flex flex-col p-4 overflow-y-auto">
          <div className="flex items-center gap-2 px-2 mb-8 mt-2">
            <div className="bg-orange-600 p-1.5 rounded-lg"><ChefHat className="w-5 h-5 text-white" /></div>
            <h1 className="font-serif font-bold text-xl text-slate-900">Admin<span className="text-orange-600">Panel</span></h1>
          </div>
          <nav className="space-y-1 flex-1">
            {[
              { id: 'overview', icon: TrendingUp, label: 'Overview' },
              { id: 'restaurants', icon: ChefHat, label: 'Restaurants' },
              { id: 'agents', icon: Bike, label: 'Delivery Agents' },
              { id: 'customers', icon: Users, label: 'Customers' },
              { id: 'verifications', icon: ShieldCheck, label: 'Verifications' },
              { id: 'reports', icon: FileText, label: 'Reports' },
            ].map((item) => (
              <button key={item.id} onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeView === item.id ? 'bg-orange-50 text-orange-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <item.icon className={`w-4 h-4 ${activeView === item.id ? 'text-orange-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 md:ml-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-slate-500"><Menu className="w-5 h-5" /></button>
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider hidden sm:block">{activeView}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-slate-900 text-white gap-2 hidden sm:flex"><Printer className="w-4 h-4" /> Print</Button>
          </div>
        </header>

        <div className="p-4 lg:p-6 flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div key={activeView} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
              {activeView === 'overview' && <Overview />}

              {activeView === 'restaurants' && (
                <TableView
                  title="Registered Restaurants"
                  data={restaurants}
                  type="Restaurant"
                  columns={['Name', 'Location', 'Status', '']}
                  onAdd={() => handleAddClick('Restaurant')}
                />
              )}

              {activeView === 'agents' && (
                <TableView
                  title="Delivery Fleet"
                  data={agents}
                  type="Agent"
                  columns={['Name', 'Email', 'Status', '']}
                  onAdd={() => handleAddClick('Agent')}
                />
              )}

              {activeView === 'customers' && (
                <TableView
                  title="Customer Base"
                  data={customers}
                  type="Customer"
                  columns={['Username', 'Email', 'Role', '']}
                />
              )}

              {activeView === 'verifications' && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                  <Card className="border-dashed border-2 border-slate-200 bg-slate-50">
                    <CardContent className="h-96 flex flex-col items-center justify-center text-slate-400">
                      <ShieldCheck className="w-16 h-16 mb-4 opacity-20" />
                      <h3 className="text-lg font-bold text-slate-600">No Pending Verifications</h3>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeView === 'reports' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-center py-20"
                >
                  <FileText className="w-20 h-20 mx-auto text-slate-200 mb-6" />
                  <h2 className="text-2xl font-bold text-slate-800 mb-2">Generate Reports</h2>
                  <Button size="lg" onClick={handlePrint} className="bg-orange-600 text-white hover:scale-105 transition-transform">Generate Daily Report</Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* MODALS */}
      {selectedItem && <DetailModal item={selectedItem} type={modalType} onClose={() => setSelectedItem(null)} />}
      {isAddModalOpen && <AddEntityModal type={addType} onClose={() => setIsAddModalOpen(false)} onSave={handleSaveNewEntity} />}

      {/* Hidden Print Layout */}
      <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-8">
        <h1 className="text-2xl font-bold mb-4">Daiz Delivery Activity Report</h1>
        <p>Total Revenue: ₹ {dashboardStats.revenue}</p>
        <p>Registered Restaurants: {dashboardStats.restaurantCount}</p>
      </div>
    </div>
  );
};

export default AdminDashboard;