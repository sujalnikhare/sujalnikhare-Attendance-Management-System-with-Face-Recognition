import axiosInstance from './axios';

export const attendanceAPI = {
  // Check in
  checkIn: async (data) => {
    const response = await axiosInstance.post('/attendance/check-in', data);
    return response.data;
  },

  // Check out
  checkOut: async (data) => {
    const response = await axiosInstance.post('/attendance/check-out', data);
    return response.data;
  },

  // Get my attendance
  getMyAttendance: async (params = {}) => {
    const response = await axiosInstance.get('/attendance/my-attendance', {
      params,
    });
    return response.data;
  },

  // Get attendance stats
  getStats: async () => {
    const response = await axiosInstance.get('/attendance/stats');
    return response.data;
  },

  // Apply for leave
  applyLeave: async (data) => {
    const response = await axiosInstance.post('/attendance/leave', data);
    return response.data;
  },

  // Apply for overtime
  applyOvertime: async (data) => {
    const response = await axiosInstance.post('/attendance/overtime', data);
    return response.data;
  },

  // Get employee attendance (admin)
  getEmployeeAttendance: async (employeeId, params = {}) => {
    const response = await axiosInstance.get(
      `/attendance/employee/${employeeId}`,
      { params }
    );
    return response.data;
  },
};
