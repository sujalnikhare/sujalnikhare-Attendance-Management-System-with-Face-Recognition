// frontend/src/components/common/AuthGuard.jsx
import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUser } from '../store/slices/authSlice';

const AuthGuard = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);

  useEffect(() => {
    // Only run on route changes, not on initial render
    if (isAuthenticated !== undefined && user !== undefined) {
      const currentPath = location.pathname;
      const userRole = user?.role?.toLowerCase().trim() || '';

      // Redirect if trying to access wrong dashboard
      if (currentPath.startsWith('/admin') && !['admin', 'super_admin'].includes(userRole)) {
        navigate('/employee/dashboard', { replace: true });
      } else if (currentPath.startsWith('/employee') && ['admin', 'super_admin'].includes(userRole)) {
        navigate('/admin/dashboard', { replace: true });
      }
    }
  }, [location.pathname, isAuthenticated, user, navigate]);

  return children;
};

export default AuthGuard;