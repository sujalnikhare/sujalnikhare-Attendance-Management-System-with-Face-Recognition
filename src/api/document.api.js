import axios from './axios';

const documentAPI = {
  // Get all documents
  getAllDocuments: async (params = {}) => {
    try {
      const response = await axios.get('/api/documents', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching documents:', error);
      throw error;
    }
  },

  // Get document by ID
  getDocumentById: async (documentId) => {
    try {
      const response = await axios.get(`/api/documents/${documentId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching document:', error);
      throw error;
    }
  },

  // Upload document
  uploadDocument: async (documentData) => {
    try {
      const formData = new FormData();
      formData.append('file', documentData.file);
      formData.append('title', documentData.title);
      formData.append('description', documentData.description || '');
      formData.append('type', documentData.type);
      formData.append('category', documentData.category || 'general');
      
      const response = await axios.post('/api/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  },

  // Update document
  updateDocument: async (documentId, documentData) => {
    try {
      const response = await axios.put(`/api/documents/${documentId}`, documentData);
      return response.data;
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  },

  // Delete document
  deleteDocument: async (documentId) => {
    try {
      const response = await axios.delete(`/api/documents/${documentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  },

  // Download document
  downloadDocument: async (documentId) => {
    try {
      const response = await axios.get(`/api/documents/${documentId}/download`, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error downloading document:', error);
      throw error;
    }
  },

  // Get document categories
  getDocumentCategories: async () => {
    try {
      const response = await axios.get('/api/documents/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Get document types
  getDocumentTypes: async () => {
    try {
      const response = await axios.get('/api/documents/types');
      return response.data;
    } catch (error) {
      console.error('Error fetching types:', error);
      throw error;
    }
  },

  // Get my documents (for employees)
  getMyDocuments: async (params = {}) => {
    try {
      const response = await axios.get('/api/employee/documents', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching my documents:', error);
      throw error;
    }
  },

  // Share document
  shareDocument: async (documentId, shareData) => {
    try {
      const response = await axios.post(`/api/documents/${documentId}/share`, shareData);
      return response.data;
    } catch (error) {
      console.error('Error sharing document:', error);
      throw error;
    }
  }
};

export default documentAPI;