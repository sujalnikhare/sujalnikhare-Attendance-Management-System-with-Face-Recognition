import axios from './axios';

const taskAPI = {
  // Get all tasks
  getAllTasks: async (params = {}) => {
    try {
      const response = await axios.get('/api/tasks', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    try {
      const response = await axios.get(`/api/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  },

  // Create task
  createTask: async (taskData) => {
    try {
      const response = await axios.post('/api/tasks', taskData);
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    try {
      const response = await axios.put(`/api/tasks/${taskId}`, taskData);
      return response.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  },

  // Delete task
  deleteTask: async (taskId) => {
    try {
      const response = await axios.delete(`/api/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  // Update task status
  updateTaskStatus: async (taskId, statusData) => {
    try {
      const response = await axios.put(`/api/tasks/${taskId}/status`, statusData);
      return response.data;
    } catch (error) {
      console.error('Error updating task status:', error);
      throw error;
    }
  },

  // Assign task to employee
  assignTask: async (taskId, employeeId) => {
    try {
      const response = await axios.post(`/api/tasks/${taskId}/assign`, { employeeId });
      return response.data;
    } catch (error) {
      console.error('Error assigning task:', error);
      throw error;
    }
  },

  // Add comment to task
  addComment: async (taskId, comment) => {
    try {
      const response = await axios.post(`/api/tasks/${taskId}/comments`, { comment });
      return response.data;
    } catch (error) {
      console.error('Error adding comment:', error);
      throw error;
    }
  },

  // Get task comments
  getComments: async (taskId) => {
    try {
      const response = await axios.get(`/api/tasks/${taskId}/comments`);
      return response.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  },

  // Get task statistics
  getTaskStats: async () => {
    try {
      const response = await axios.get('/api/tasks/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching task stats:', error);
      throw error;
    }
  },

  // Get my tasks (for employees)
  getMyTasks: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/tasks', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching my tasks:', error);
      throw error;
    }
  },

  // Log task time
  logTime: async (taskId, timeData) => {
    try {
      const response = await axios.post(`/api/tasks/${taskId}/log-time`, timeData);
      return response.data;
    } catch (error) {
      console.error('Error logging time:', error);
      throw error;
    }
  },

  // Get task time logs
  getTimeLogs: async (taskId) => {
    try {
      const response = await axios.get(`/api/tasks/${taskId}/time-logs`);
      return response.data;
    } catch (error) {
      console.error('Error fetching time logs:', error);
      throw error;
    }
  }
};

export default taskAPI;