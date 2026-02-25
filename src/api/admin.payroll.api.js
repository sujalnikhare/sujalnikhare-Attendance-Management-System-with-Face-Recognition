import axios from './axios';

const admin_payrollAPI = {
  // Get all payroll records (admin)
  getPayrolls: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/payroll', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching payrolls:', error);
      throw error;
    }
  },

  // Get payroll by ID
  getPayrollById: async (payrollId) => {
    try {
      const response = await axios.get(`/api/admin/payroll/${payrollId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payroll:', error);
      throw error;
    }
  },

  // Generate payroll for month
  generatePayroll: async (data) => {
    try {
      const response = await axios.post('/api/admin/payroll/generate', data);
      return response.data;
    } catch (error) {
      console.error('Error generating payroll:', error);
      throw error;
    }
  },

  // Process payment
  processPayment: async (payrollId, data = {}) => {
    try {
      const response = await axios.post(`/api/admin/payroll/${payrollId}/process`, data);
      return response.data;
    } catch (error) {
      console.error('Error processing payment:', error);
      throw error;
    }
  },

  // Update payroll record
  updatePayroll: async (payrollId, payrollData) => {
    try {
      const response = await axios.put(`/api/admin/payroll/${payrollId}`, payrollData);
      return response.data;
    } catch (error) {
      console.error('Error updating payroll:', error);
      throw error;
    }
  },

  // Delete payroll record
  deletePayroll: async (payrollId) => {
    try {
      const response = await axios.delete(`/api/admin/payroll/${payrollId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting payroll:', error);
      throw error;
    }
  },

  // Get payroll statistics
  getPayrollStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/payroll/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching payroll stats:', error);
      throw error;
    }
  },

  // Get employees list for payroll
  getEmployees: async () => {
    try {
      const response = await axios.get('/api/admin/payroll/employees');
      return response.data;
    } catch (error) {
      console.error('Error fetching employees for payroll:', error);
      throw error;
    }
  },

  // Export payroll report
  exportPayroll: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/payroll/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting payroll:', error);
      throw error;
    }
  },

  // Bulk process payments
  bulkProcessPayments: async (payrollIds, data = {}) => {
    try {
      const response = await axios.post('/api/admin/payroll/bulk-process', {
        payrollIds,
        ...data
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk processing payments:', error);
      throw error;
    }
  },

  // Get salary components
  getSalaryComponents: async () => {
    try {
      const response = await axios.get('/api/admin/payroll/components');
      return response.data;
    } catch (error) {
      console.error('Error fetching salary components:', error);
      throw error;
    }
  },

  // Update salary component
  updateSalaryComponent: async (componentId, componentData) => {
    try {
      const response = await axios.put(`/api/admin/payroll/components/${componentId}`, componentData);
      return response.data;
    } catch (error) {
      console.error('Error updating salary component:', error);
      throw error;
    }
  },

  // Get payment methods
  getPaymentMethods: async () => {
    try {
      const response = await axios.get('/api/admin/payroll/payment-methods');
      return response.data;
    } catch (error) {
      console.error('Error fetching payment methods:', error);
      throw error;
    }
  },

  // Generate payslips
  generatePayslips: async (payrollIds) => {
    try {
      const response = await axios.post('/api/admin/payroll/generate-payslips', { payrollIds });
      return response.data;
    } catch (error) {
      console.error('Error generating payslips:', error);
      throw error;
    }
  },

  // Send payslips via email
  sendPayslips: async (payrollIds) => {
    try {
      const response = await axios.post('/api/admin/payroll/send-payslips', { payrollIds });
      return response.data;
    } catch (error) {
      console.error('Error sending payslips:', error);
      throw error;
    }
  },

  // Get payroll history
  getPayrollHistory: async (employeeId) => {
    try {
      const response = await axios.get(`/api/admin/payroll/employee/${employeeId}/history`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payroll history:', error);
      throw error;
    }
  }
};

export default admin_payrollAPI;