import axios from './axios';

export const dashboardAPI = {
  // Get complete dashboard data
  getDashboardData: async () => {
    const response = await axios.get('/dashboard');
    return response.data;
  },

  // Get real-time stats
  getLiveStats: async () => {
    const response = await axios.get('/dashboard/live-stats');
    return response.data;
  },

  // Get recent activities
  getRecentActivities: async (limit = 10) => {
    const response = await axios.get(`/dashboard/activities?limit=${limit}`);
    return response.data;
  },

  // Get notifications
  getNotifications: async () => {
    const response = await axios.get('/dashboard/notifications');
    return response.data;
  }
};
