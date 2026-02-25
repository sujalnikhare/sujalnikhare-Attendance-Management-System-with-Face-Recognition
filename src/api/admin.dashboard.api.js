import axios from './axios';

const admin_dashboardAPI = {
  // Get dashboard stats
  getDashboardStats: async () => {
    try {
      const response = await axios.get('/api/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  // Get recent activities
  getRecentActivities: async () => {
    try {
      const response = await axios.get('/api/admin/dashboard/activities');
      return response.data;
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      throw error;
    }
  },

  // Get attendance overview
  getAttendanceOverview: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/dashboard/attendance', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching attendance overview:', error);
      throw error;
    }
  },

  // Get performance metrics
  getPerformanceMetrics: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/dashboard/performance', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      throw error;
    }
  }
};

export default admin_dashboardAPI;