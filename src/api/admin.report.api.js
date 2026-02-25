import axios from './axios';

const admin_reportAPI = {
  // Get all reports (admin)
  getAllReports: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/reports', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching reports:', error);
      throw error;
    }
  },

  // Get report by ID
  getReportById: async (reportId) => {
    try {
      const response = await axios.get(`/api/admin/reports/${reportId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching report:', error);
      throw error;
    }
  },

  // Approve report
  approveReport: async (reportId, data = {}) => {
    try {
      const response = await axios.put(`/api/admin/reports/${reportId}/approve`, data);
      return response.data;
    } catch (error) {
      console.error('Error approving report:', error);
      throw error;
    }
  },

  // Reject report
  rejectReport: async (reportId, data = {}) => {
    try {
      const response = await axios.put(`/api/admin/reports/${reportId}/reject`, data);
      return response.data;
    } catch (error) {
      console.error('Error rejecting report:', error);
      throw error;
    }
  },

  // Mark as reviewed
  markAsReviewed: async (reportId) => {
    try {
      const response = await axios.put(`/api/admin/reports/${reportId}/review`);
      return response.data;
    } catch (error) {
      console.error('Error marking report as reviewed:', error);
      throw error;
    }
  },

  // Delete report
  deleteReport: async (reportId) => {
    try {
      const response = await axios.delete(`/api/admin/reports/${reportId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting report:', error);
      throw error;
    }
  },

  // Update report
  updateReport: async (reportId, reportData) => {
    try {
      const response = await axios.put(`/api/admin/reports/${reportId}`, reportData);
      return response.data;
    } catch (error) {
      console.error('Error updating report:', error);
      throw error;
    }
  },

  // Get report statistics
  getReportStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/reports/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching report stats:', error);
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

  // Export reports
  exportReports: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/reports/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting reports:', error);
      throw error;
    }
  },

  // Bulk approve/reject reports
  bulkProcessReports: async (reportIds, action, data = {}) => {
    try {
      const response = await axios.post('/api/admin/reports/bulk-process', {
        reportIds,
        action,
        ...data
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk processing reports:', error);
      throw error;
    }
  },

  // Get report types
  getReportTypes: async () => {
    try {
      const response = await axios.get('/api/admin/reports/types');
      return response.data;
    } catch (error) {
      console.error('Error fetching report types:', error);
      throw error;
    }
  },

  // Create custom report
  createCustomReport: async (reportData) => {
    try {
      const response = await axios.post('/api/admin/reports/custom', reportData);
      return response.data;
    } catch (error) {
      console.error('Error creating custom report:', error);
      throw error;
    }
  },

  // Generate analytics report
  generateAnalyticsReport: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/reports/analytics', { params });
      return response.data;
    } catch (error) {
      console.error('Error generating analytics report:', error);
      throw error;
    }
  },

  // Get report templates
  getReportTemplates: async () => {
    try {
      const response = await axios.get('/api/admin/reports/templates');
      return response.data;
    } catch (error) {
      console.error('Error fetching report templates:', error);
      throw error;
    }
  },

  // Download report as PDF
  downloadReportPDF: async (reportId) => {
    try {
      const response = await axios.get(`/api/admin/reports/${reportId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading report PDF:', error);
      throw error;
    }
  }
};

export default admin_reportAPI;