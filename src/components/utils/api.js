// frontend/src/components/utils/api.js
import axios from './axios';

// Create and export API endpoints
export const attendanceAPI = {
  getAttendances: () => axios.get('/api/attendance'),
  markAttendance: (data) => axios.post('/api/attendance/mark', data),
  // ... other attendance methods
};

export const authAPI = {
  login: (data) => axios.post('/api/auth/login', data),
  register: (data) => axios.post('/api/auth/register', data),
  getProfile: () => axios.get('/api/auth/profile'),
  // ... other auth methods
};

export const taskAPI = {
  getTasks: () => axios.get('/api/tasks'),
  createTask: (data) => axios.post('/api/tasks', data),
  // ... other task methods
};

export const leaveAPI = {
  getLeaves: () => axios.get('/api/leaves'),
  applyLeave: (data) => axios.post('/api/leaves', data),
  // ... other leave methods
};

// If you still want a default export, you can do:
const api = {
  attendance: attendanceAPI,
  auth: authAPI,
  task: taskAPI,
  leave: leaveAPI,
};

export default api;