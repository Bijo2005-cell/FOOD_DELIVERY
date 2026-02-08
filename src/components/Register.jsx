import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Leaf, User, Mail, Lock, Phone, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

const Register = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  // Check if user is already logged in - REMOVED to allow access
  /*
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    // Only redirect if we have both token AND valid user data
    if (token && userStr) {
      navigate('/customer');
    }
  }, [navigate]);
  */

  // Clear error when form data changes
  useEffect(() => {
    if (serverError) {
      setServerError('');
    }
  }, [formData]);

  const validateForm = () => {
    if (!formData.username || !formData.email || !formData.phone || !formData.password) {
      toast.error('All fields are required');
      return false;
    }
    if (formData.username.length < 3) {
      toast.error('Username must be at least 3 characters long');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      toast.error('Please enter a valid phone number (10 digits)');
      return false;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      // 1. Prepare Payload
      // Using 'customer' role to match your Database Schema requirements
      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        role: 'customer'
      };

      // 2. Send API Request
      const response = await api.post('/auth/register', payload);

      // 3. Handle Response
      const token = response.data.token || response.data.accessToken;
      let userData = response.data.user || response.data.userData || { username: formData.username, role: 'customer' };

      if (token) {
        // --- CRITICAL FIX START ---
        // We must add 'isAuthenticated: true' because your ProtectedRoute in App.jsx looks for it.
        // Without this, the app will redirect you back to Login immediately.
        const userToSave = {
          ...userData,
          isAuthenticated: true
        };
        // --- CRITICAL FIX END ---

        // Save to LocalStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userToSave));

        toast.success('Registration successful! Welcome.');

        // Immediate redirect to Customer Dashboard
        // Using 'replace: true' so they can't click "back" to the register page
        navigate('/customer', { replace: true });

      } else {
        // Fallback: If for some reason token is missing but success is true
        // We try to login anyway or show an error, but we do NOT send to login page as requested
        throw new Error('Registration successful but login token was missing.');
      }

    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
      setServerError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50/50 p-4 relative">
      <div
        className="absolute inset-0 z-0 opacity-[0.4]"
        style={{
          backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      ></div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[450px] z-10"
      >
        <div className="flex justify-center mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="text-gray-500 hover:text-gray-900 hover:bg-transparent transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </div>

        <Card className="border border-gray-100 shadow-xl shadow-gray-200/50 bg-white rounded-2xl">
          <CardContent className="p-8 pt-10">
            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 bg-orange-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20">
                <Leaf className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-serif font-bold text-orange-600 mb-2">Daiz Delivery</h1>
              <p className="text-gray-500 text-sm">Create your customer account</p>
            </div>

            {serverError && (
              <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-sm text-center">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="username" className="text-sm font-medium text-gray-700">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="username"
                    name="username"
                    type="text"
                    className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all rounded-xl"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all rounded-xl"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all rounded-xl"
                    placeholder="Enter your phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all rounded-xl"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">Confirm Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    className="pl-10 h-11 bg-white border-gray-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all rounded-xl"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 mt-4 bg-gray-950 hover:bg-black text-white font-medium rounded-xl transition-colors shadow-lg shadow-gray-900/10 text-base"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Account...
                  </>
                ) : 'Create Account'}
              </Button>

              <div className="text-center text-sm text-gray-500 mt-6">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                >
                  Sign in
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-8 text-center px-6">
          <p className="text-xs text-gray-400 leading-relaxed">
            By creating an account, you agree to Daiz Delivery's Terms of Service and Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;