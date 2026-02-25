import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { 
  Users, Calendar, TrendingUp, DollarSign, 
  Briefcase, FileText, Clock, CheckCircle,
  AlertCircle, BarChart3,
  Download, Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import admin_dashboardAPI from '../../../api/admin.dashboard.api';


const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    activeProjects: 0,
    pendingTasks: 0,
    totalPayroll: 0,
    attendanceRate: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const statsResponse = await admin_dashboardAPI.getDashboardStats();
      const activitiesResponse = await admin_dashboardAPI.getRecentActivities();
      
      if (statsResponse.data) {
        setStats(statsResponse.data);
      }
      
      if (activitiesResponse.data) {
        setRecentActivities(activitiesResponse.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
      setStats({
        totalEmployees: 156,
        presentToday: 142,
        activeProjects: 18,
        pendingTasks: 45,
        totalPayroll: 125000,
        attendanceRate: 95.2,
      });
      setRecentActivities([
        { id: 1, user: 'John Doe', action: 'Checked in', time: '9:15 AM', status: 'success' },
        { id: 2, user: 'Jane Smith', action: 'Submitted report', time: '10:30 AM', status: 'info' },
        { id: 3, user: 'Bob Johnson', action: 'Late arrival', time: '9:45 AM', status: 'warning' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center text-sm">
          <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
          <span className="text-green-600 font-medium">{trend}</span>
          <span className="text-gray-500 ml-2">from last month</span>
        </div>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats Summary */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Overview</h2>
          <p className="text-gray-600">Real-time insights into your organization's performance</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button className="px-4 py-2 bg-white border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all duration-200 flex items-center shadow-sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-200 flex items-center shadow-sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Employees"
          value={stats.totalEmployees}
          icon={Users}
          color="bg-blue-500"
          trend="+12%"
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          icon={CheckCircle}
          color="bg-green-500"
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects}
          icon={Briefcase}
          color="bg-purple-500"
          trend="+5%"
        />
        <StatCard
          title="Pending Tasks"
          value={stats.pendingTasks}
          icon={AlertCircle}
          color="bg-yellow-500"
        />
        <StatCard
          title="Monthly Payroll"
          value={`$${stats.totalPayroll.toLocaleString()}`}
          icon={DollarSign}
          color="bg-green-500"
          trend="+8%"
        />
        <StatCard
          title="Attendance Rate"
          value={`${stats.attendanceRate}%`}
          icon={Calendar}
          color="bg-blue-500"
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Attendance Overview</h3>
              <p className="text-sm text-gray-500">Last 30 days performance</p>
            </div>
            <select className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last quarter</option>
            </select>
          </div>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-xl">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Attendance chart will be displayed here</p>
              <p className="text-sm text-gray-500 mt-2">Integrate with your chart library</p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
              <p className="text-sm text-gray-500">Latest system activities</p>
            </div>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View All →
            </button>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start p-3 hover:bg-gray-50 rounded-lg transition-all duration-200">
                <div className={`p-2 rounded-lg mr-3 ${
                  activity.status === 'success' ? 'bg-green-100' :
                  activity.status === 'warning' ? 'bg-yellow-100' :
                  activity.status === 'pending' ? 'bg-blue-100' : 'bg-gray-100'
                }`}>
                  {activity.status === 'success' && <CheckCircle className="h-4 w-4 text-green-600" />}
                  {activity.status === 'warning' && <AlertCircle className="h-4 w-4 text-yellow-600" />}
                  {activity.status === 'pending' && <Clock className="h-4 w-4 text-blue-600" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{activity.user}</p>
                  <p className="text-sm text-gray-600">{activity.action}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-100">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="bg-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-blue-300">
            <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Add Employee</p>
            <p className="text-xs text-gray-500 mt-1">Add new staff member</p>
          </button>
          <button className="bg-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-green-300">
            <DollarSign className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Process Payroll</p>
            <p className="text-xs text-gray-500 mt-1">Run payroll for this month</p>
          </button>
          <button className="bg-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-purple-300">
            <FileText className="h-6 w-6 text-purple-600 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Generate Reports</p>
            <p className="text-xs text-gray-500 mt-1">Create monthly reports</p>
          </button>
          <button className="bg-white p-4 rounded-xl text-center hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-gray-300">
            <Briefcase className="h-6 w-6 text-gray-600 mx-auto mb-2" />
            <p className="font-medium text-gray-900">Assign Project</p>
            <p className="text-xs text-gray-500 mt-1">Create new project</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;