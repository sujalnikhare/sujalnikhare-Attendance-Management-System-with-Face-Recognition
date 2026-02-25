// // frontend/src/components/common/PrivateRoute.jsx - Add better session handling
// import React, { useEffect, useState } from 'react';
// import { Navigate, useLocation } from 'react-router-dom';
// import { useSelector, useDispatch } from 'react-redux';
// import { selectIsAuthenticated, selectUser, selectAuthInitialized, getProfile } from '../store/slices/authSlice';

// const PrivateRoute = ({ children, allowedRoles = [] }) => {
//   const location = useLocation();
//   const dispatch = useDispatch();
//   const isAuthenticated = useSelector(selectIsAuthenticated);
//   const user = useSelector(selectUser);
//   const isInitialized = useSelector(selectAuthInitialized);
//   const [loading, setLoading] = useState(true);
//   const [checkingSession, setCheckingSession] = useState(true);

//   useEffect(() => {
//     const checkSession = async () => {
//       const token = localStorage.getItem('token');
      
//       if (token && (!isAuthenticated || !user)) {
//         try {
//           console.log('🔄 Checking session validity...');
//           await dispatch(getProfile()).unwrap();
//         } catch (error) {
//           console.log('❌ Session check failed');
//         }
//       }
//       setCheckingSession(false);
//     };

//     checkSession();
//   }, [dispatch, isAuthenticated, user]);

//   useEffect(() => {
//     // Wait for auth to be initialized and session check
//     if (isInitialized !== undefined && !checkingSession) {
//       setLoading(false);
//     }
//   }, [isInitialized, checkingSession]);

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-screen">
//         <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
//       </div>
//     );
//   }

//   if (!isAuthenticated || !user) {
//     // Redirect to login if not authenticated
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   // Normalize user role
//   const userRole = user.role?.toLowerCase().trim() || '';
  
//   // Normalize allowed roles
//   const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase().trim());
  
//   // Check if user has required role
//   const hasRequiredRole = normalizedAllowedRoles.length === 0 || 
//                          normalizedAllowedRoles.includes(userRole);

//   if (!hasRequiredRole) {
//     console.warn(`Access denied: User role "${userRole}" not in allowed roles:`, normalizedAllowedRoles);
    
//     // Redirect to appropriate dashboard based on role
//     if (userRole === 'admin' || userRole === 'super_admin') {
//       return <Navigate to="/admin/dashboard" replace />;
//     } else {
//       return <Navigate to="/employee/dashboard" replace />;
//     }
//   }

//   return children;
// };

// export default PrivateRoute;










// frontend/src/components/common/PrivateRoute.jsx - TEMPORARY SIMPLE VERSION
import React from 'react';

const PrivateRoute = ({ children }) => {
  // TEMPORARY: Completely bypass all authentication
  console.log('🔓 TEMPORARY: Bypassing authentication check');
  
  return children;
};

export default PrivateRoute;