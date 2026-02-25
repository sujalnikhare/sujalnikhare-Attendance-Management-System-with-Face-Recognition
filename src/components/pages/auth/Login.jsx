import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';

const Login = () => {
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      toast.error('Please enter both email and password');
      return;
    }
    
    setIsLoading(true);
    
    try {
      console.log('🔄 Attempting login with:', formData.email);
      
      // Clear any existing auth data first
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('persist:auth');
      localStorage.removeItem('persist:root');
      
      // Use Redux dispatch for login
      const result = await dispatch(login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password
      })).unwrap();
      
      console.log('✅ Login API response:', result);
      
      if (result.success && result.user && result.token) {
        toast.success('Login successful!');
        
        // Store auth data
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        
        // Wait a moment for state to update
        setTimeout(() => {
          const userRole = result.user.role?.toLowerCase().trim();
          console.log('🔍 User role after login:', userRole);
          
          // Force redirect based on role
          if (userRole === 'admin') {
            console.log('➡️ Redirecting to ADMIN dashboard');
            window.location.href = '/admin/dashboard';
          } else {
            console.log('➡️ Redirecting to EMPLOYEE dashboard');
            window.location.href = '/employee/dashboard';
          }
        }, 100);
      } else {
        console.error('❌ Login failed - invalid response:', result);
        toast.error(result.message || 'Login failed: Invalid response from server');
      }
    } catch (error) {
      console.error('❌ Login failed:', error);
      
      // Show specific error messages
      const errorMessage = error || 'Login failed. Please check your credentials.';
      
      if (errorMessage.includes('Invalid email or password')) {
        toast.error('Invalid email or password. Please try again.');
      } else if (errorMessage.includes('Account is')) {
        toast.error(errorMessage);
      } else if (errorMessage.includes('Network Error')) {
        toast.error('Cannot connect to server. Please check your connection.');
      } else {
        toast.error(errorMessage);
      }
      
      // Clear form on error
      setFormData({
        email: formData.email,
        password: ''
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Quick login buttons for testing
  const handleQuickLogin = (email, role) => {
    setFormData({
      email,
      password: 'password123'
    });
    
    // Auto-submit after 500ms
    setTimeout(() => {
      document.querySelector('button[type="submit"]').click();
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Attendance Management System
          </h2>
          <p className="text-gray-600">
            Sign in to access your dashboard
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your email"
              />
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-2 text-gray-500 text-sm"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Quick Login Buttons */}
          <div className="mt-6 space-y-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('sujalnikhare31@gmail.com', 'admin')}
              className="w-full py-2 px-4 bg-red-50 border border-red-200 rounded-md text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Quick Login as Admin
            </button>
            
            <button
              type="button"
              onClick={() => handleQuickLogin('sujalnikhare@gmail.com', 'employee')}
              className="w-full py-2 px-4 bg-green-50 border border-green-200 rounded-md text-sm font-medium text-green-700 hover:bg-green-100"
            >
              Quick Login as Employee
            </button>
          </div>

          {/* Test Info */}
          <div className="mt-6 p-4 bg-gray-50 rounded-md">
            <h4 className="font-medium text-gray-900 mb-2">Test Credentials:</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p><strong>Admin:</strong> sujalnikhare31@gmail.com</p>
              <p><strong>Employee:</strong> sujalnikhare@gmail.com</p>
              <p><strong>Password for both:</strong> password123</p>
            </div>
          </div>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
                Register here
              </Link>
            </p>
          </div>
        </div>

        {/* Debug Info */}
        <div className="mt-4 text-center text-xs text-gray-500">
          <p>Check browser console (F12) for debug logs</p>
          <p>Backend: {process.env.REACT_APP_API_URL || 'http://localhost:5000'}</p>
        </div>
      </div>
    </div>
  );
};

export default Login;