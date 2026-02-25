// frontend/src/api/employee.api.js
import axios from './axios';

const employeeAPI = {
  // Get employee profile
  getProfile: async () => {
    try {
      const response = await axios.get('/api/employee/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }
  },

  // Update employee profile
  updateProfile: async (profileData) => {
    try {
      const response = await axios.put('/api/employee/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  // Get employee attendance
  getMyAttendance: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/attendance', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching attendance:', error);
      throw error;
    }
  },

  // Get employee tasks
  getMyTasks: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/tasks', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  // Get employee projects
  getMyProjects: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/projects', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  },

  // Get employee salary
  getMySalary: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/salary', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching salary:', error);
      throw error;
    }
  },

  // Get employee leaves
  getMyLeaves: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/leaves', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching leaves:', error);
      throw error;
    }
  },

  // Apply for leave
  applyLeave: async (leaveData) => {
    try {
      const response = await axios.post('/api/employee/leaves', leaveData);
      return response.data;
    } catch (error) {
      console.error('Error applying for leave:', error);
      throw error;
    }
  },

  // Check in
  checkIn: async (data) => {
    try {
      const response = await axios.post('/api/employee/check-in', data);
      return response.data;
    } catch (error) {
      console.error('Error checking in:', error);
      throw error;
    }
  },

  // Check out
  checkOut: async (data) => {
    try {
      const response = await axios.post('/api/employee/check-out', data);
      return response.data;
    } catch (error) {
      console.error('Error checking out:', error);
      throw error;
    }
  },

  // Get dashboard stats
  getDashboardStats: async () => {
    try {
      const response = await axios.get('/api/employee/dashboard/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      throw error;
    }
  },

  // Update task status
  updateTaskStatus: async (taskId, statusData) => {
    try {
      const response = await axios.put(`/api/employee/tasks/${taskId}/status`, statusData);
      return response.data;
    } catch (error) {
      console.error('Error updating task status:', error);
      throw error;
    }
  },

  // Submit report
  submitReport: async (reportData) => {
    try {
      const response = await axios.post('/api/employee/reports', reportData);
      return response.data;
    } catch (error) {
      console.error('Error submitting report:', error);
      throw error;
    }
  },

  // Update password
  updatePassword: async (passwordData) => {
    try {
      const response = await axios.put('/api/employee/update-password', passwordData);
      return response.data;
    } catch (error) {
      console.error('Error updating password:', error);
      throw error;
    }
  },

  // Upload profile photo
  uploadProfilePhoto: async (photoFile) => {
    try {
      const formData = new FormData();
      formData.append('photo', photoFile);
      
      const response = await axios.post('/api/employee/upload-photo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading photo:', error);
      throw error;
    }
  }
};

export default employeeAPI;