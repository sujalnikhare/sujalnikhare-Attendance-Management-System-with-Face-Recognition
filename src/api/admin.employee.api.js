import axios from './axios';

const admin_employeeAPI = {
  // Get all employees
  getAllEmployees: async (params = {}) => {
    try {
      console.log('📊 Fetching employees...');
      const response = await axios.get('/api/admin/employees', { params });
      return response;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  // Create new employee
  createEmployee: async (employeeData) => {
    try {
      console.log('➕ Creating employee:', employeeData);
      const response = await axios.post('/api/admin/employees', employeeData);
      return response;
    } catch (error) {
      console.error('Error creating employee:', error);
      throw error;
    }
  },

  // Get departments list
  getDepartments: async () => {
    try {
      console.log('🏢 Fetching departments...');
      const response = await axios.get('/api/admin/employees/departments');
      return response;
    } catch (error) {
      console.error('Error fetching departments:', error);
      // Return default departments if API fails
      return {
        data: {
          success: true,
          data: ['Engineering', 'HR', 'Marketing', 'Sales', 'Finance', 'Operations', 'IT', 'Customer Support']
        }
      };
    }
  },

  // Get employee statistics
  getEmployeeStats: async () => {
    try {
      console.log('📈 Fetching employee stats...');
      const response = await axios.get('/api/admin/employees/stats');
      return response;
    } catch (error) {
      console.error('Error fetching employee stats:', error);
      // Return default stats
      return {
        data: {
          success: true,
          data: {
            total: 0,
            active: 0,
            inactive: 0
          }
        }
      };
    }
  }
};

export default admin_employeeAPI;