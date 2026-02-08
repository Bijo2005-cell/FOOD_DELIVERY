import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';

// Context
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Components (Public)
import Home from './components/Home';
import Login from './components/Login';
import Register from './components/Register';
import Menu from './components/Menu';
import Cart from './components/Cart';
// REMOVED: import AddStaff from './components/AddStaff';

// Pages (Protected Dashboards & Views)
import AddFoodItem from './pages/AddFoodItem';
import CustomerDashboard from "./pages/CustomerDashboard";
import RestaurantDetails from './pages/RestaurantDetails';
import RestaurantDashboard from './pages/RestaurantDashboard';
import AdminDashboard from './pages/AdminDashboard';
import UserProfile from './pages/UserProfile';
import Checkout from './pages/Checkout';
import OrderTracking from './pages/OrderTracking';
import CustomerOrder from './pages/CustomerOrder';
import DeliveryAgent from './components/DeliveryAgent';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  // Check for user in localStorage
  const user = JSON.parse(localStorage.getItem('user'));

  // 1. Not Logged In? Redirect to Login
  if (!user || !user.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. Role Check (Optional)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'restaurant') return <Navigate to="/restaurant-dashboard" replace />;
    if (user.role === 'delivery') return <Navigate to="/delivery-agent" replace />;
    return <Navigate to="/customer" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="min-h-screen bg-white font-sans text-gray-900">
            <Routes>
              {/* --- Public Routes --- */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/restaurant/:id" element={<RestaurantDetails />} />
              <Route path="/cart" element={<Cart />} />

              {/* --- Customer Routes --- */}
              <Route path="/customer" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              } />
              <Route path="/checkout" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <Checkout />
                </ProtectedRoute>
              } />
              <Route path="/order-tracking/:orderId" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <OrderTracking />
                </ProtectedRoute>
              } />
              <Route path="/orders" element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerOrder />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute allowedRoles={['customer', 'admin', 'restaurant', 'delivery']}>
                  <UserProfile />
                </ProtectedRoute>
              } />

              {/* --- Restaurant Owner Routes --- */}
              <Route path="/restaurant-dashboard" element={
                <ProtectedRoute allowedRoles={['restaurant', 'admin']}>
                  <RestaurantDashboard />
                </ProtectedRoute>
              } />

              <Route path="/add-food-item" element={
                <ProtectedRoute allowedRoles={['restaurant', 'admin']}>
                  <AddFoodItem />
                </ProtectedRoute>
              } />

              {/* --- Delivery Agent Routes --- */}
              <Route path="/delivery-agent" element={
                <ProtectedRoute allowedRoles={['delivery', 'admin']}>
                  <DeliveryAgent />
                </ProtectedRoute>
              } />

              {/* --- Admin Routes --- */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              {/* REMOVED: Route for AddStaff */}

              {/* Catch All - Redirect to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <Toaster position="top-right" richColors />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;