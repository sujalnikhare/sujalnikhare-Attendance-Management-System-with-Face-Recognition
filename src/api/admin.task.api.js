import axios from './axios';

const admin_taskAPI = {
  // Get all tasks (admin)
  getAllTasks: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/tasks', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      throw error;
    }
  },

  // Get task by ID
  getTaskById: async (taskId) => {
    try {
      const response = await axios.get(`/api/admin/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task:', error);
      throw error;
    }
  },

  // Create task
  createTask: async (taskData) => {
    try {
      const response = await axios.post('/api/admin/tasks', taskData);
      return response.data;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  // Update task
  updateTask: async (taskId, taskData) => {
    try {
      const response = await axios.put(`/api/admin/tasks/${taskId}`, taskData);
      return response.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  },

  // Delete task
  deleteTask: async (taskId) => {
    try {
      const response = await axios.delete(`/api/admin/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  // Update task status
  updateTaskStatus: async (taskId, statusData) => {
    try {
      const response = await axios.put(`/api/admin/tasks/${taskId}/status`, statusData);
      return response.data;
    } catch (error) {
      console.error('Error updating task status:', error);
      throw error;
    }
  },

  // Get task statistics
  getTaskStats: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/tasks/stats', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching task stats:', error);
      throw error;
    }
  },

  // Get employees list for assignment
  getEmployees: async () => {
    try {
      const response = await axios.get('/api/admin/tasks/employees');
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  // Get projects list
  getProjects: async () => {
    try {
      const response = await axios.get('/api/admin/tasks/projects');
      return response.data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  },

  // Export tasks
  exportTasks: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/tasks/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting tasks:', error);
      throw error;
    }
  },

  // Bulk assign tasks
  bulkAssignTasks: async (taskIds, employeeId) => {
    try {
      const response = await axios.post('/api/admin/tasks/bulk-assign', {
        taskIds,
        employeeId
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk assigning tasks:', error);
      throw error;
    }
  },

  // Bulk update task status
  bulkUpdateTaskStatus: async (taskIds, status) => {
    try {
      const response = await axios.put('/api/admin/tasks/bulk-status', {
        taskIds,
        status
      });
      return response.data;
    } catch (error) {
      console.error('Error bulk updating task status:', error);
      throw error;
    }
  },

  // Get task categories
  getTaskCategories: async () => {
    try {
      const response = await axios.get('/api/admin/tasks/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching task categories:', error);
      throw error;
    }
  },

  // Update task priority
  updateTaskPriority: async (taskId, priority) => {
    try {
      const response = await axios.put(`/api/admin/tasks/${taskId}/priority`, { priority });
      return response.data;
    } catch (error) {
      console.error('Error updating task priority:', error);
      throw error;
    }
  },

  // Add comment to task
  addTaskComment: async (taskId, comment) => {
    try {
      const response = await axios.post(`/api/admin/tasks/${taskId}/comments`, { comment });
      return response.data;
    } catch (error) {
      console.error('Error adding task comment:', error);
      throw error;
    }
  },

  // Get task comments
  getTaskComments: async (taskId) => {
    try {
      const response = await axios.get(`/api/admin/tasks/${taskId}/comments`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task comments:', error);
      throw error;
    }
  },

  // Update task completion
  updateTaskCompletion: async (taskId, completionRate) => {
    try {
      const response = await axios.put(`/api/admin/tasks/${taskId}/completion`, { completionRate });
      return response.data;
    } catch (error) {
      console.error('Error updating task completion:', error);
      throw error;
    }
  },

  // Log task time
  logTaskTime: async (taskId, timeData) => {
    try {
      const response = await axios.post(`/api/admin/tasks/${taskId}/log-time`, timeData);
      return response.data;
    } catch (error) {
      console.error('Error logging task time:', error);
      throw error;
    }
  },

  // Get task time logs
  getTaskTimeLogs: async (taskId) => {
    try {
      const response = await axios.get(`/api/admin/tasks/${taskId}/time-logs`);
      return response.data;
    } catch (error) {
      console.error('Error fetching task time logs:', error);
      throw error;
    }
  }
};

export default admin_taskAPI;