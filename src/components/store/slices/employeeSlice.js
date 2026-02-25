// frontend/src/components/store/slices/employeeSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import employeeAPI from '../../../api/employee.api';
import taskAPI from '../../../api/task.api';
import leaveAPI from '../../../api/leave.api';
import attendanceAPI from '../../../api/attendance.api';

// Async thunks for employee
export const fetchEmployeeProfile = createAsyncThunk(
  'employee/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getProfile();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch profile');
    }
  }
);

export const updateEmployeeProfile = createAsyncThunk(
  'employee/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.updateProfile(profileData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const fetchEmployeeAttendance = createAsyncThunk(
  'employee/fetchAttendance',
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getMyAttendance(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
    }
  }
);

export const checkIn = createAsyncThunk(
  'employee/checkIn',
  async (data, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.checkIn(data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check in');
    }
  }
);

export const checkOut = createAsyncThunk(
  'employee/checkOut',
  async (data, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.checkOut(data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to check out');
    }
  }
);

export const fetchEmployeeTasks = createAsyncThunk(
  'employee/fetchTasks',
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getMyTasks(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  }
);

export const updateTaskStatus = createAsyncThunk(
  'employee/updateTaskStatus',
  async ({ taskId, statusData }, { rejectWithValue }) => {
    try {
      const response = await taskAPI.updateTaskStatus(taskId, statusData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task');
    }
  }
);

export const fetchEmployeeLeaves = createAsyncThunk(
  'employee/fetchLeaves',
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getMyLeaves(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaves');
    }
  }
);

export const applyForLeave = createAsyncThunk(
  'employee/applyLeave',
  async (leaveData, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.applyLeave(leaveData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to apply for leave');
    }
  }
);

export const fetchEmployeeProjects = createAsyncThunk(
  'employee/fetchProjects',
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getMyProjects(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch projects');
    }
  }
);

export const fetchEmployeeSalary = createAsyncThunk(
  'employee/fetchSalary',
  async (params, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getMySalary(params);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch salary');
    }
  }
);

export const fetchEmployeeDashboard = createAsyncThunk(
  'employee/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await employeeAPI.getDashboardStats();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard');
    }
  }
);

const employeeSlice = createSlice({
  name: 'employee',
  initialState: {
    profile: {
      data: null,
      loading: false,
      error: null,
    },
    attendance: {
      data: [],
      stats: {},
      loading: false,
      error: null,
      todayStatus: null,
    },
    tasks: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    leaves: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    projects: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    salary: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    dashboard: {
      stats: {},
      recentActivities: [],
      loading: false,
      error: null,
    },
  },
  reducers: {
    clearEmployeeError: (state) => {
      Object.keys(state).forEach(key => {
        if (state[key].error) state[key].error = null;
      });
    },
    resetEmployeeState: (state) => {
      Object.keys(state).forEach(key => {
        state[key] = employeeSlice.getInitialState()[key];
      });
    },
    updateTodayStatus: (state, action) => {
      state.attendance.todayStatus = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Profile
      .addCase(fetchEmployeeProfile.pending, (state) => {
        state.profile.loading = true;
        state.profile.error = null;
      })
      .addCase(fetchEmployeeProfile.fulfilled, (state, action) => {
        state.profile.loading = false;
        state.profile.data = action.payload.data;
      })
      .addCase(fetchEmployeeProfile.rejected, (state, action) => {
        state.profile.loading = false;
        state.profile.error = action.payload;
      })
      
      // Attendance
      .addCase(fetchEmployeeAttendance.pending, (state) => {
        state.attendance.loading = true;
        state.attendance.error = null;
      })
      .addCase(fetchEmployeeAttendance.fulfilled, (state, action) => {
        state.attendance.loading = false;
        state.attendance.data = action.payload.data || [];
        state.attendance.stats = action.payload.stats || {};
      })
      .addCase(fetchEmployeeAttendance.rejected, (state, action) => {
        state.attendance.loading = false;
        state.attendance.error = action.payload;
      })
      
      // Check In
      .addCase(checkIn.fulfilled, (state, action) => {
        state.attendance.todayStatus = 'checked_in';
        // Update attendance list
        if (state.attendance.data) {
          state.attendance.data.unshift(action.payload.data);
        }
      })
      
      // Check Out
      .addCase(checkOut.fulfilled, (state, action) => {
        state.attendance.todayStatus = 'checked_out';
        // Update the latest attendance record
        if (state.attendance.data && state.attendance.data.length > 0) {
          const latestIndex = state.attendance.data.findIndex(
            att => att._id === action.payload.data._id
          );
          if (latestIndex !== -1) {
            state.attendance.data[latestIndex] = action.payload.data;
          }
        }
      })
      
      // Tasks
      .addCase(fetchEmployeeTasks.pending, (state) => {
        state.tasks.loading = true;
        state.tasks.error = null;
      })
      .addCase(fetchEmployeeTasks.fulfilled, (state, action) => {
        state.tasks.loading = false;
        state.tasks.data = action.payload.data || [];
        state.tasks.stats = action.payload.stats || {};
      })
      .addCase(fetchEmployeeTasks.rejected, (state, action) => {
        state.tasks.loading = false;
        state.tasks.error = action.payload;
      })
      
      // Update Task Status
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const index = state.tasks.data.findIndex(task => task._id === action.meta.arg.taskId);
        if (index !== -1) {
          state.tasks.data[index] = action.payload.data;
        }
      })
      
      // Dashboard
      .addCase(fetchEmployeeDashboard.pending, (state) => {
        state.dashboard.loading = true;
        state.dashboard.error = null;
      })
      .addCase(fetchEmployeeDashboard.fulfilled, (state, action) => {
        state.dashboard.loading = false;
        state.dashboard.stats = action.payload.stats || {};
        state.dashboard.recentActivities = action.payload.recentActivities || [];
      })
      .addCase(fetchEmployeeDashboard.rejected, (state, action) => {
        state.dashboard.loading = false;
        state.dashboard.error = action.payload;
      })
      
      // Leaves
      .addCase(fetchEmployeeLeaves.pending, (state) => {
        state.leaves.loading = true;
        state.leaves.error = null;
      })
      .addCase(fetchEmployeeLeaves.fulfilled, (state, action) => {
        state.leaves.loading = false;
        state.leaves.data = action.payload.data || [];
        state.leaves.stats = action.payload.stats || {};
      })
      .addCase(fetchEmployeeLeaves.rejected, (state, action) => {
        state.leaves.loading = false;
        state.leaves.error = action.payload;
      })
      
      // Apply Leave
      .addCase(applyForLeave.fulfilled, (state, action) => {
        state.leaves.data.unshift(action.payload.data);
      });
  },
});

export const { clearEmployeeError, resetEmployeeState, updateTodayStatus } = employeeSlice.actions;
export default employeeSlice.reducer;