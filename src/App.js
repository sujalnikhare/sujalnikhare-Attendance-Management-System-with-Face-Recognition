// frontend/src/App.js
import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './components/store/store';
import { setUser, setToken } from './components/store/slices/authSlice'; // Updated imports
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './styles/main.css';
import webSocketService, { initWebSocket } from './components/utils/websocket';

// Correct lazy load function with proper error handling
const lazyLoad = (importFunc) => 
  lazy(() => 
    importFunc().catch((error) => {
      console.error('Lazy loading error:', error);
      // Return a module with a fallback component
      return {
        default: () => (
          <div className="flex justify-center items-center h-screen">
            <div className="text-center">
              <div className="text-2xl text-red-600 mb-4">⚠️ Error Loading Component</div>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Reload Page
              </button>
            </div>
          </div>
        )
      };
    })
  );

// Home page with two buttons
const HomePage = lazy(() => import('./components/pages/HomePage'));

// Layouts
const AdminLayout = lazyLoad(() => import('./components/pages/admin/AdminLayout'));
const EmployeeLayout = lazyLoad(() => import('./components/pages/employee/EmployeeLayout'));

// Public pages
const Login = lazyLoad(() => import('./components/pages/auth/Login'));
const Register = lazyLoad(() => import('./components/pages/auth/Register'));
const NotFound = lazyLoad(() => import('./components/pages/shared/NotFound'));
const Unauthorized = lazyLoad(() => import('./components/pages/shared/Unauthorized'));

// Admin pages
const AdminDashboard = lazyLoad(() => import('./components/pages/admin/Dashboard'));
const AttendanceManagement = lazyLoad(() => import('./components/pages/admin/AttendanceManagement'));
const Employees = lazyLoad(() => import('./components/pages/admin/Employees'));
const TaskManagement = lazyLoad(() => import('./components/pages/admin/TaskManagement'));
const ProjectManagement = lazyLoad(() => import('./components/pages/admin/ProjectManagement'));
const ReportManagement = lazyLoad(() => import('./components/pages/admin/ReportManagement'));
const PayrollManagement = lazyLoad(() => import('./components/pages/admin/PayrollManagement'));
const SalaryManagement = lazyLoad(() => import('./components/pages/admin/SalaryManagement'));
const LeaveManagement = lazyLoad(() => import('./components/pages/admin/LeaveManagement'));

// Employee pages
const EmployeeDashboard = lazyLoad(() => import('./components/pages/employee/Dashboard'));
const EmployeeAttendance = lazyLoad(() => import('./components/pages/employee/Attendance'));
const EmployeeTasks = lazyLoad(() => import('./components/pages/employee/Tasks'));
const EmployeeProjects = lazyLoad(() => import('./components/pages/employee/Projects'));
const EmployeeReports = lazyLoad(() => import('./components/pages/employee/Reports'));
const EmployeeSalary = lazyLoad(() => import('./components/pages/employee/Salary'));
const EmployeeLeaves = lazyLoad(() => import('./components/pages/employee/Leaves'));
const EmployeeProfile = lazyLoad(() => import('./components/pages/employee/Profile'));

// Simple Loader
const SimpleLoader = () => (
  <div className="flex justify-center items-center h-screen bg-gradient-to-br from-gray-50 to-blue-50">
    <div className="text-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600 mx-auto mb-4"></div>
      <p className="text-gray-600 text-lg font-medium">Loading Attendance Management System...</p>
      <p className="text-gray-500 text-sm mt-2">Please wait while we prepare your dashboard</p>
    </div>
  </div>
);

// PersistGate loader
const PersistLoader = () => (
  <div className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-50 to-purple-50">
    <div className="text-center">
      <div className="animate-pulse h-16 w-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
        <svg className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <p className="text-gray-700 font-semibold">Restoring your session...</p>
    </div>
  </div>
);

// WebSocket Initializer Component
const WebSocketInitializer = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Initialize WebSocket
    initWebSocket();

    // Connect WebSocket when authenticated
    if (isAuthenticated && user) {
      setTimeout(() => {
        webSocketService.connect();
        
        // Join user-specific rooms
        webSocketService.subscribeToLeaves();
      }, 1000);
    }

    // Cleanup on unmount
    return () => {
      webSocketService.disconnect();
    };
  }, [isAuthenticated, user]);

  return null;
};

// Auth Initializer Component - Checks localStorage for temporary sessions
const AuthInitializer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    // Check for temporary session in localStorage
    const checkTemporarySession = () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr && !isAuthenticated) {
        try {
          const userData = JSON.parse(userStr);
          
          // If this is a temporary token (starts with 'temp-')
          if (token.startsWith('temp-')) {
            console.log('🔓 Found temporary session, logging in automatically');
            
            // Dispatch setUser and setToken actions
            dispatch(setUser(userData));
            dispatch(setToken(token));
            
            // Redirect based on role if not already on appropriate dashboard
            const currentPath = location.pathname;
            const userRole = userData.role?.toLowerCase();
            
            if (userRole === 'admin' && !currentPath.startsWith('/admin')) {
              navigate('/admin/dashboard', { replace: true });
            } else if (userRole === 'employee' && !currentPath.startsWith('/employee')) {
              navigate('/employee/dashboard', { replace: true });
            }
          }
        } catch (error) {
          console.error('❌ Error processing temporary session:', error);
          // Clear invalid session
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
    };

    checkTemporarySession();
  }, [dispatch, navigate, location, isAuthenticated]);

  return null;
};

// Route Guard Component
const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  
  return children;
};

// Main App Component
function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<PersistLoader />} persistor={persistor}>
        <Router>
          <WebSocketInitializer />
          <AuthInitializer />
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
            toastClassName="!rounded-xl !shadow-lg"
            progressClassName="!bg-gradient-to-r from-blue-500 to-purple-600"
          />
          <Suspense fallback={<SimpleLoader />}>
            <Routes>
              {/* Root path - Go to home page */}
              <Route path="/" element={<Navigate to="/home" replace />} />
              
              {/* Home page */}
              <Route path="/home" element={<HomePage />} />
              
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/unauthorized" element={<Unauthorized />} />
              
              {/* ==================== ADMIN ROUTES ==================== */}
              <Route 
                path="/admin/*" 
                element={
                  <PrivateRoute allowedRoles={['admin', 'manager']}>
                    <AdminLayout />
                  </PrivateRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="attendance" element={<AttendanceManagement />} />
                <Route path="employees" element={<Employees />} />
                <Route path="tasks" element={<TaskManagement />} />
                <Route path="projects" element={<ProjectManagement />} />
                <Route path="reports" element={<ReportManagement />} />
                <Route path="payroll" element={<PayrollManagement />} />
                <Route path="salary" element={<SalaryManagement />} />
                <Route path="leaves" element={<LeaveManagement />} />
              </Route>
              
              {/* ==================== EMPLOYEE ROUTES ==================== */}
              <Route 
                path="/employee/*" 
                element={
                  <PrivateRoute allowedRoles={['employee', 'manager', 'hr', 'admin']}>
                    <EmployeeLayout />
                  </PrivateRoute>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<EmployeeDashboard />} />
                <Route path="attendance" element={<EmployeeAttendance />} />
                <Route path="tasks" element={<EmployeeTasks />} />
                <Route path="projects" element={<EmployeeProjects />} />
                <Route path="reports" element={<EmployeeReports />} />
                <Route path="salary" element={<EmployeeSalary />} />
                <Route path="leaves" element={<EmployeeLeaves />} />
                <Route path="profile" element={<EmployeeProfile />} />
              </Route>
              
              {/* 404 page */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Router>
      </PersistGate>
    </Provider>
  );
}

export default App;