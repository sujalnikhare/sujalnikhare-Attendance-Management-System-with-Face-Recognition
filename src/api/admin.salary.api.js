import axios from './axios';

const admin_salaryAPI = {
  // Get all salary records (admin)
  getAllSalaries: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/salaries', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching salaries:', error);
      throw error;
    }
  },

  // Get salary by ID
  getSalaryById: async (salaryId) => {
    try {
      const response = await axios.get(`/api/admin/salaries/${salaryId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching salary:', error);
      throw error;
    }
  },

  // Create salary record
  createSalary: async (salaryData) => {
    try {
      const response = await axios.post('/api/admin/salaries', salaryData);
      return response.data;
    } catch (error) {
      console.error('Error creating salary:', error);
      throw error;
    }
  },

  // Update salary record
  updateSalary: async (salaryId, salaryData) => {
    try {
      const response = await axios.put(`/api/admin/salaries/${salaryId}`, salaryData);
      return response.data;
    } catch (error) {
      console.error('Error updating salary:', error);
      throw error;
    }
  },

  // Delete salary record
  deleteSalary: async (salaryId) => {
    try {
      const response = await axios.delete(`/api/admin/salaries/${salaryId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting salary:', error);
      throw error;
    }
  },

  // Get salary statistics
  getSalaryStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/salaries/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching salary stats:', error);
      throw error;
    }
  },

  // Get departments list
  getDepartments: async () => {
    try {
      const response = await axios.get('/api/admin/salaries/departments');
      return response.data;
    } catch (error) {
      console.error('Error fetching departments:', error);
      throw error;
    }
  },

  // Export salary report
  exportSalaries: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/salaries/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting salaries:', error);
      throw error;
    }
  },

  // Bulk update salaries
  bulkUpdateSalaries: async (salaryIds, updateData) => {
    try {
      const response = await axios.put('/api/admin/salaries/bulk-update', {
        salaryIds,
        updateData
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk updating salaries:', error);
      throw error;
    }
  },

  // Get salary structure
  getSalaryStructure: async (employeeId) => {
    try {
      const response = await axios.get(`/api/admin/salaries/employee/${employeeId}/structure`);
      return response.data;
    } catch (error) {
      console.error('Error fetching salary structure:', error);
      throw error;
    }
  },

  // Update salary structure
  updateSalaryStructure: async (employeeId, structureData) => {
    try {
      const response = await axios.put(`/api/admin/salaries/employee/${employeeId}/structure`, structureData);
      return response.data;
    } catch (error) {
      console.error('Error updating salary structure:', error);
      throw error;
    }
  },

  // Get salary components
  getSalaryComponents: async () => {
    try {
      const response = await axios.get('/api/admin/salaries/components');
      return response.data;
    } catch (error) {
      console.error('Error fetching salary components:', error);
      throw error;
    }
  },

  // Get salary history
  getSalaryHistory: async (employeeId) => {
    try {
      const response = await axios.get(`/api/admin/salaries/employee/${employeeId}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching salary history:', error);
      throw error;
    }
  },

  // Calculate salary
  calculateSalary: async (employeeId, params = {}) => {
    try {
      const response = await axios.get(`/api/admin/salaries/employee/${employeeId}/calculate`, { params });
      return response.data;
    } catch (error) {
      console.error('Error calculating salary:', error);
      throw error;
    }
  },

  // Apply salary increment
  applyIncrement: async (employeeId, incrementData) => {
    try {
      const response = await axios.post(`/api/admin/salaries/employee/${employeeId}/increment`, incrementData);
      return response.data;
    } catch (error) {
      console.error('Error applying salary increment:', error);
      throw error;
    }
  },

  // Get salary bands
  getSalaryBands: async () => {
    try {
      const response = await axios.get('/api/admin/salaries/bands');
      return response.data;
    } catch (error) {
      console.error('Error fetching salary bands:', error);
      throw error;
    }
  },

  // Update salary band
  updateSalaryBand: async (bandId, bandData) => {
    try {
      const response = await axios.put(`/api/admin/salaries/bands/${bandId}`, bandData);
      return response.data;
    } catch (error) {
      console.error('Error updating salary band:', error);
      throw error;
    }
  }
};

export default admin_salaryAPI;