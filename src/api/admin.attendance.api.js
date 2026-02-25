import axios from './axios';

const admin_attendanceAPI = {
  // Get all attendance records (admin)
  getAllAttendance: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/attendance', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching attendance:', error);
      throw error;
    }
  },

  // Get attendance statistics
  getStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/attendance/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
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

  // Update attendance record
  updateAttendance: async (attendanceId, data) => {
    try {
      const response = await axios.put(`/api/admin/attendance/${attendanceId}`, data);
      return response.data;
    } catch (error) {
      console.error('Error updating attendance:', error);
      throw error;
    }
  },

  // Delete attendance record
  deleteAttendance: async (attendanceId) => {
    try {
      const response = await axios.delete(`/api/admin/attendance/${attendanceId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting attendance:', error);
      throw error;
    }
  },

  // Manual check-in/check-out
  manualCheckIn: async (employeeId, data) => {
    try {
      const response = await axios.post(`/api/admin/attendance/${employeeId}/checkin`, data);
      return response.data;
    } catch (error) {
      console.error('Error manual check-in:', error);
      throw error;
    }
  },

  manualCheckOut: async (employeeId, data) => {
    try {
      const response = await axios.post(`/api/admin/attendance/${employeeId}/checkout`, data);
      return response.data;
    } catch (error) {
      console.error('Error manual check-out:', error);
      throw error;
    }
  },

  // Mark attendance as reviewed
  markAsReviewed: async (attendanceId) => {
    try {
      const response = await axios.put(`/api/admin/attendance/${attendanceId}/review`);
      return response.data;
    } catch (error) {
      console.error('Error marking as reviewed:', error);
      throw error;
    }
  },

  // Export attendance report
  exportReport: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/attendance/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting attendance report:', error);
      throw error;
    }
  }
};

export default admin_attendanceAPI;