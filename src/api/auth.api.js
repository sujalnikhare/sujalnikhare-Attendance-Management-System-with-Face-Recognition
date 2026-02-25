// frontend/src/api/auth.api.js
import axios from './axios';

export const authAPI = {
  login: async (credentials) => {
    try {
      const response = await axios.post('/api/auth/login', credentials);
      return response;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  },

  register: async (userData) => {
    try {
      const response = await axios.post('/api/auth/register', userData);
      return response;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  },

  getProfile: async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      return response;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  },

  logout: async () => {
    try {
      const response = await axios.post('/api/auth/logout');
      return response;
    } catch (error) {
      throw error.response?.data || { message: 'Network error' };
    }
  }
};

export default authAPI;