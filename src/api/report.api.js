import axios from './axios';

const reportAPI = {
  // Get all reports
  getAllReports: async (params = {}) => {
    try {
      const response = await axios.get('/api/reports', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw error;
    }
  },

  // Get report by ID
  getReportById: async (reportId) => {
    try {
      const response = await axios.get(`/api/reports/${reportId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching report:', error);
      throw error;
    }
  },

  // Create report
  createReport: async (reportData) => {
    try {
      const response = await axios.post('/api/reports', reportData);
      return response.data;
    } catch (error) {
      console.error('Error creating report:', error);
      throw error;
    }
  },

  // Update report
  updateReport: async (reportId, reportData) => {
    try {
      const response = await axios.put(`/api/reports/${reportId}`, reportData);
      return response.data;
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  },

  // Delete report
  deleteReport: async (reportId) => {
    try {
      const response = await axios.delete(`/api/reports/${reportId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting report:', error);
      throw error;
    }
  },

  // Approve report
  approveReport: async (reportId, approvalData) => {
    try {
      const response = await axios.put(`/api/reports/${reportId}/approve`, approvalData);
      return response.data;
    } catch (error) {
      console.error('Error approving report:', error);
      throw error;
    }
  },

  // Reject report
  rejectReport: async (reportId, rejectionData) => {
    try {
      const response = await axios.put(`/api/reports/${reportId}/reject`, rejectionData);
      return response.data;
    } catch (error) {
      console.error('Error rejecting report:', error);
      throw error;
    }
  },

  // Get my reports (for employees)
  getMyReports: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/reports', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching my reports:', error);
      throw error;
    }
  },

  // Submit report (employee)
  submitReport: async (reportData) => {
    try {
      const response = await axios.post('/api/employee/reports', reportData);
      return response.data;
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error;
    }
  },

  // Get report statistics
  getReportStats: async () => {
    try {
      const response = await axios.get('/api/reports/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching report stats:', error);
      throw error;
    }
  },

  // Export reports
  exportReports: async (params = {}) => {
    try {
      const response = await axios.get('/api/reports/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting reports:', error);
      throw error;
    }
  },

  // Download report as PDF
  downloadReportPDF: async (reportId) => {
    try {
      const response = await axios.get(`/api/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading report:', error);
      throw error;
    }
  }
};

export default reportAPI;