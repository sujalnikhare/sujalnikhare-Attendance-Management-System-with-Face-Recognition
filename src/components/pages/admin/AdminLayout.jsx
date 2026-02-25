import React, { useState } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, selectUser } from '../../store/slices/authSlice';
import {
  LayoutDashboard,
  Users,
  Calendar,
  DollarSign,
  Briefcase,
  FileText,
  Clock,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  Shield,
  FileCheck,
  ListTodo
} from 'lucide-react';
import { toast } from 'react-toastify';

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const navigationItems = [
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: LayoutDashboard,
      exact: true,
      roles: ['admin', 'manager']
    },
    {
      name: 'Employees',
      path: '/admin/employees',
      icon: Users,
      roles: ['admin']
    },
    {
      name: 'Attendance',
      path: '/admin/attendance',
      icon: Calendar,
      roles: ['admin', 'manager']
    },
    {
      name: 'Payroll',
      path: '/admin/payroll',
      icon: DollarSign,
      roles: ['admin']
    },
    {
      name: 'Salary',
      path: '/admin/salary',
      icon: DollarSign,
      roles: ['admin']
    },
    {
      name: 'Projects',
      path: '/admin/projects',
      icon: Briefcase,
      roles: ['admin', 'manager']
    },
    {
      name: 'Tasks',
      path: '/admin/tasks',
      icon: ListTodo,
      roles: ['admin', 'manager']
    },
    {
      name: 'Leaves',
      path: '/admin/leaves',
      icon: FileCheck,
      roles: ['admin', 'manager']
    },
    {
      name: 'Reports',
      path: '/admin/reports',
      icon: FileText,
      roles: ['admin', 'manager']
    },
    {
      name: 'Profile',
      path: '/employee/profile',
      icon: User,
      roles: ['admin', 'manager', 'employee']
    }
  ];

  // Filter navigation items based on user role
  const filteredNavItems = navigationItems.filter(item => 
    item.roles.includes(user?.role || 'employee')
  );

  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-white shadow-xl z-50
        transition-all duration-300 ease-in-out
        ${isSidebarOpen ? 'w-64' : 'w-20'}
        ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className={`flex items-center ${!isSidebarOpen && 'justify-center w-full'}`}>
            {isSidebarOpen ? (
              <div className="flex items-center space-x-2">
                <Shield className="h-8 w-8 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-800">HR Admin</h1>
              </div>
            ) : (
              <Shield className="h-8 w-8 text-blue-600" />
            )}
          </div>
          {isSidebarOpen && (
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-500" />
            </button>
          )}
        </div>

        {/* User Profile */}
        {isSidebarOpen && (
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                {user?.firstName?.charAt(0) || 'A'}
              </div>
              <div>
                <p className="font-semibold text-gray-800">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-sm text-gray-500 capitalize">{user?.role || 'Admin'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)]">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path, item.exact);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  flex items-center p-3 rounded-xl transition-all duration-200
                  ${active 
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-600 border-l-4 border-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                  ${!isSidebarOpen && 'justify-center'}
                `}
                onClick={() => setIsMobileSidebarOpen(false)}
              >
                <Icon className={`h-5 w-5 ${!isSidebarOpen && 'mx-auto'}`} />
                {isSidebarOpen && (
                  <span className="ml-3 font-medium">{item.name}</span>
                )}
                {!isSidebarOpen && active && (
                  <div className="absolute right-2 h-2 w-2 bg-blue-600 rounded-full"></div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100 bg-white">
          <div className="space-y-2">
            <button
              onClick={handleLogout}
              className={`
                flex items-center p-3 rounded-xl text-red-600 hover:bg-red-50 w-full transition
                ${!isSidebarOpen && 'justify-center'}
              `}
            >
              <LogOut className="h-5 w-5" />
              {isSidebarOpen && <span className="ml-3">Logout</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`
        transition-all duration-300 ease-in-out min-h-screen
        ${isSidebarOpen ? 'lg:pl-64' : 'lg:pl-20'}
      `}>
        {/* Top Navigation Bar */}
        <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-30">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <Menu className="h-5 w-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden lg:flex p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {isSidebarOpen ? (
                  <ChevronLeft className="h-5 w-5 text-gray-600" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-gray-600" />
                )}
              </button>
              
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  {getGreeting()}, {user?.firstName || 'Admin'}
                </h1>
                <p className="text-sm text-gray-500">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 rounded-full hover:bg-gray-100 transition-colors">
                <Bell className="h-5 w-5 text-gray-600" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="text-right hidden md:block">
                  <p className="font-semibold text-gray-800">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-sm text-gray-500 capitalize">{user?.role || 'Admin'}</p>
                </div>
                <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {user?.firstName?.charAt(0) || 'A'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-gray-100 bg-white py-4 px-6">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <p>© {new Date().getFullYear()} HR Management System. All rights reserved.</p>
            <p className="mt-2 md:mt-0">
              Version 1.0.0 • Last updated: Today
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;