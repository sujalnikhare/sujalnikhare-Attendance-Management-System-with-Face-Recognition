// frontend/src/api/admin.leave.api.js
import axios from './axios';


const admin_leaveAPI = {
  // Get all leave requests (admin)
  getAllLeaves: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/leaves', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leaves:', error);
      throw error;
    }
  },

  // Get leave by ID
  getLeaveById: async (leaveId) => {
    try {
      const response = await axios.get(`/api/admin/leaves/${leaveId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching leave:', error);
      throw error;
    }
  },

  // Approve leave request
  approveLeave: async (leaveId, data = {}) => {
    try {
      const response = await axios.put(`/api/admin/leaves/${leaveId}/approve`, data);
      return response.data;
    } catch (error) {
      console.error('Error approving leave:', error);
      throw error;
    }
  },

  // Reject leave request
  rejectLeave: async (leaveId, data = {}) => {
    try {
      const response = await axios.put(`/api/admin/leaves/${leaveId}/reject`, data);
      return response.data;
    } catch (error) {
      console.error('Error rejecting leave:', error);
      throw error;
    }
  },

  // Cancel leave request (admin)
  cancelLeave: async (leaveId) => {
    try {
      const response = await axios.put(`/api/admin/leaves/${leaveId}/cancel`);
      return response.data;
    } catch (error) {
      console.error('Error cancelling leave:', error);
      throw error;
    }
  },

  // Delete leave request
  deleteLeave: async (leaveId) => {
    try {
      const response = await axios.delete(`/api/admin/leaves/${leaveId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting leave:', error);
      throw error;
    }
  },

  // Update leave request
  updateLeave: async (leaveId, leaveData) => {
    try {
      const response = await axios.put(`/api/admin/leaves/${leaveId}`, leaveData);
      return response.data;
    } catch (error) {
      console.error('Error updating leave:', error);
      throw error;
    }
  },

  // Get leave statistics
  getLeaveStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/leaves/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leave stats:', error);
      throw error;
    }
  },

  // Get employees list for filters
  getEmployees: async () => {
    try {
      const response = await axios.get('/api/admin/employees/list');
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  // Export leave report
  exportLeaves: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/leaves/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting leaves:', error);
      throw error;
    }
  },

  // Bulk approve/reject leaves
  bulkProcessLeaves: async (leaveIds, action, data = {}) => {
    try {
      const response = await axios.post('/api/admin/leaves/bulk-process', {
        leaveIds,
        action,
        ...data
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk processing leaves:', error);
      throw error;
    }
  },

  // Get leave types
  getLeaveTypes: async () => {
    try {
      const response = await axios.get('/api/admin/leaves/types');
      return response.data;
    } catch (error) {
      console.error('Error fetching leave types:', error);
      throw error;
    }
  },

  // Get leave balance for employee
  getLeaveBalance: async (employeeId) => {
    try {
      const response = await axios.get(`/api/admin/leaves/${employeeId}/balance`);
      return response.data;
    } catch (error) {
      console.error('Error fetching leave balance:', error);
      throw error;
    }
  },

  // Set leave policy
  updateLeavePolicy: async (policyData) => {
    try {
      const response = await axios.put('/api/admin/leaves/policy', policyData);
      return response.data;
    } catch (error) {
      console.error('Error updating leave policy:', error);
      throw error;
    }
  }
};

export default admin_leaveAPI;