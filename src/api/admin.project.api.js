import axios from './axios';

const admin_projectAPI = {
  // Get all projects (admin)
  getAllProjects: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/projects', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  },

  // Get project by ID
  getProjectById: async (projectId) => {
    try {
      const response = await axios.get(`/api/admin/projects/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching project:', error);
      throw error;
    }
  },

  // Create project
  createProject: async (projectData) => {
    try {
      const response = await axios.post('/api/admin/projects', projectData);
      return response.data;
    } catch (error) {
      console.error('Error creating project:', error);
      throw error;
    }
  },

  // Update project
  updateProject: async (projectId, projectData) => {
    try {
      const response = await axios.put(`/api/admin/projects/${projectId}`, projectData);
      return response.data;
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  },

  // Delete project
  deleteProject: async (projectId) => {
    try {
      const response = await axios.delete(`/api/admin/projects/${projectId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting project:', error);
      throw error;
    }
  },

  // Assign employees to project
  assignEmployees: async (projectId, employeeIds) => {
    try {
      const response = await axios.post(`/api/admin/projects/${projectId}/assign`, { employeeIds });
      return response.data;
    } catch (error) {
      console.error('Error assigning employees:', error);
      throw error;
    }
  },

  // Get project statistics
  getProjectStats: async () => {
    try {
      const response = await axios.get('/api/admin/projects/stats');
      return response.data;
    } catch (error) {
      console.error('Error fetching project stats:', error);
      throw error;
    }
  },

  // Get employees for project assignment
  getEmployees: async () => {
    try {
      const response = await axios.get('/api/admin/projects/employees');
      return response.data;
    } catch (error) {
      console.error('Error fetching employees:', error);
      throw error;
    }
  },

  // Export projects
  exportProjects: async (params = {}) => {
    try {
      const response = await axios.get('/api/admin/projects/export', {
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting projects:', error);
      throw error;
    }
  }
};

export default admin_projectAPI;