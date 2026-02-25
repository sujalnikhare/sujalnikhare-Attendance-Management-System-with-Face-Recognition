// frontend/src/api/leave.api.js
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const leaveApi = {
  // Test API connection
  testConnection: async () => {
    try {
      const response = await api.get('/api/leaves/test');
      return response.data;
    } catch (error) {
      console.error('Leave API test error:', error);
      throw error;
    }
  },

  // Get my leaves (employee) - FIXED PATH
  getMyLeaves: async () => {
    try {
      const response = await api.get('/api/leaves/my'); // ✅ Correct path
      return response.data;
    } catch (error) {
      console.error('Error fetching my leaves:', error);
      throw error;
    }
  },

  // Get all leaves (admin)
  getAllLeaves: async (params = {}) => {
    try {
      const response = await api.get('/api/leaves/all', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching all leaves:', error);
      throw error;
    }
  },

  // Apply for leave - FIXED PATH
  createLeave: async (leaveData) => {
    try {
      console.log('📤 Submitting leave:', leaveData);
      const response = await api.post('/api/leaves', leaveData); // ✅ Correct path
      console.log('✅ Leave submitted:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error creating leave:', error);
      if (error.response) {
        console.error('Server response:', error.response.data);
        console.error('Status:', error.response.status);
      }
      throw error;
    }
  },

  // Update leave
  updateLeave: async (id, leaveData) => {
    try {
      const response = await api.put(`/api/leaves/${id}`, leaveData);
      return response.data;
    } catch (error) {
      console.error('Error updating leave:', error);
      throw error;
    }
  },

  // Delete leave
  deleteLeave: async (id) => {
    try {
      const response = await api.delete(`/api/leaves/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting leave:', error);
      throw error;
    }
  },

  // Cancel leave
  cancelLeave: async (id) => {
    try {
      const response = await api.put(`/api/leaves/${id}/cancel`);
      return response.data;
    } catch (error) {
      console.error('Error cancelling leave:', error);
      throw error;
    }
  },

  // Approve leave (admin)
  approveLeave: async (id, comments = '') => {
    try {
      const response = await api.put(`/api/leaves/${id}/approve`, { comments });
      return response.data;
    } catch (error) {
      console.error('Error approving leave:', error);
      throw error;
    }
  },

  // Reject leave (admin)
  rejectLeave: async (id, reason) => {
    try {
      const response = await api.put(`/api/leaves/${id}/reject`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error rejecting leave:', error);
      throw error;
    }
  },

  // Get leave statistics
  getLeaveStats: async () => {
    try {
      const response = await api.get('/api/leaves/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching leave stats:', error);
      throw error;
    }
  },

  // Get employee leaves (admin)
  getEmployeeLeaves: async (employeeId) => {
    try {
      const response = await api.get(`/api/leaves/employee/${employeeId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching employee leaves:', error);
      throw error;
    }
  }
};

export default leaveApi;