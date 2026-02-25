// frontend/src/components/pages/HomePage.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  const handleAdminAccess = () => {
    // Create temporary admin session
    const adminUser = {
      id: 'temp-admin-id',
      email: 'admin@company.com',
      role: 'admin',
      fullName: 'Administrator',
      status: 'active',
      employeeId: 'ADMIN001',
      department: 'Administration',
      position: 'System Administrator'
    };
    
    localStorage.setItem('user', JSON.stringify(adminUser));
    localStorage.setItem('token', 'temp-admin-token-' + Date.now());
    localStorage.removeItem('persist:auth');
    localStorage.removeItem('persist:root');
    
    console.log('🔓 Accessing Admin Dashboard');
    navigate('/admin/dashboard');
  };

  const handleEmployeeAccess = () => {
    // Create temporary employee session
    const employeeUser = {
      id: 'temp-employee-id',
      email: 'employee@company.com',
      role: 'employee',
      fullName: 'John Doe',
      status: 'active',
      employeeId: 'EMP001',
      department: 'Engineering',
      position: 'Software Engineer'
    };
    
    localStorage.setItem('user', JSON.stringify(employeeUser));
    localStorage.setItem('token', 'temp-employee-token-' + Date.now());
    localStorage.removeItem('persist:auth');
    localStorage.removeItem('persist:root');
    
    console.log('👤 Accessing Employee Dashboard');
    navigate('/employee/dashboard');
  };

  const handleTestLogin = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-2xl shadow-xl">
              <svg className="h-16 w-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Attendance Management System
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Streamline attendance tracking, leave management, and workforce analytics
          </p>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Admin Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-blue-100 hover:border-blue-300 transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6">
              <div className="flex items-center">
                <div className="bg-white/20 p-3 rounded-xl mr-4">
                  <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A9 9 0 0112 21c2.5 0 4.847-.655 6.879-1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Administrator</h2>
                  <p className="text-blue-100">Full System Access</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-3 mb-6">
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Manage all employees and attendance
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Approve/reject leave requests
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Generate reports and analytics
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  System configuration
                </li>
              </ul>
              <button
                onClick={handleAdminAccess}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 transform hover:-translate-y-1"
              >
                Access Admin Dashboard
              </button>
            </div>
          </div>

          {/* Employee Card */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border-2 border-green-100 hover:border-green-300 transition-all duration-300 hover:shadow-2xl">
            <div className="bg-gradient-to-r from-green-600 to-green-800 p-6">
              <div className="flex items-center">
                <div className="bg-white/20 p-3 rounded-xl mr-4">
                  <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Employee</h2>
                  <p className="text-green-100">Personal Dashboard</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <ul className="space-y-3 mb-6">
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Check-in/Check-out attendance
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Apply for leaves and view status
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  View assigned tasks and projects
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Access payslips and reports
                </li>
              </ul>
              <button
                onClick={handleEmployeeAccess}
                className="w-full py-3 px-4 bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold rounded-lg hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all duration-300 transform hover:-translate-y-1"
              >
                Access Employee Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Want to test the login system?</h3>
                <p className="text-gray-600">Try the actual login authentication (currently being fixed)</p>
              </div>
              <button
                onClick={handleTestLogin}
                className="mt-4 md:mt-0 px-6 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors duration-300"
              >
                Go to Login Page
              </button>
            </div>
          </div>

          {/* System Info */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-blue-600">5000</div>
              <div className="text-sm text-gray-600">Backend Port</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-green-600">3000</div>
              <div className="text-sm text-gray-600">Frontend Port</div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-purple-600">8</div>
              <div className="text-sm text-gray-600">Database Collections</div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              This is a temporary access system. Login authentication is currently being fixed.
            </p>
            <div className="mt-4 flex justify-center space-x-4">
              <a href="http://localhost:5000" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-800 hover:underline">
                Backend API
              </a>
              <span className="text-gray-300">•</span>
              <a href="http://localhost:5000/api/health" target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:text-green-800 hover:underline">
                API Health
              </a>
              <span className="text-gray-300">•</span>
              <a href="http://localhost:5000/api/auth/debug-users" target="_blank" rel="noopener noreferrer" className="text-sm text-purple-600 hover:text-purple-800 hover:underline">
                Debug Users
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;