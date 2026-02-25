import api from './axios';

export const projectAPI = {
  // Get all projects
  getAllProjects: (params) => 
    api.get('/projects', { params }),
    
  // Get single project
  getProject: (id) => 
    api.get(`/projects/${id}`),
    
  // Create project
  createProject: (data) => 
    api.post('/projects', data),
    
  // Update project
  updateProject: (id, data) => 
    api.put(`/projects/${id}`, data),
    
  // Delete project
  deleteProject: (id) => 
    api.delete(`/projects/${id}`),
    
  // Add team member
  addTeamMember: (id, data) => 
    api.post(`/projects/${id}/team-members`, data),
    
  // Upload document
  uploadDocument: (id, file) => {
    const formData = new FormData();
    formData.append('document', file);
    return api.post(`/projects/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
    
  // Get project stats
  getProjectStats: () => 
    api.get('/projects/stats'),
    
  // Get my projects (for employees)
  getMyProjects: (params) => 
    api.get('/projects', { params }),
};