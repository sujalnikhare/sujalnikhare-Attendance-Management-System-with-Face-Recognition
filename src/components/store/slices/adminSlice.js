// frontend/src/components/store/slices/adminSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import admin_attendanceAPI from '../../../api/admin.attendance.api';
import admin_employeeAPI from '../../../api/admin.employee.api';
import admin_leaveAPI from '../../../api/admin.leave.api';
import admin_payrollAPI from '../../../api/admin.payroll.api';
import admin_projectAPI from '../../../api/admin.project.api';
import admin_reportAPI from '../../../api/admin.report.api';
import admin_salaryAPI from '../../../api/admin.salary.api';
import admin_taskAPI from '../../../api/admin.task.api';
import admin_dashboardAPI from '../../../api/admin.dashboard.api';

// Async thunks for each module
export const fetchAttendance = createAsyncThunk(
  'admin/fetchAttendance',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_attendanceAPI.getAllAttendance(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
    }
  }
);

export const fetchEmployees = createAsyncThunk(
  'admin/fetchEmployees',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_employeeAPI.getAllEmployees(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch employees');
    }
  }
);

export const fetchLeaves = createAsyncThunk(
  'admin/fetchLeaves',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_leaveAPI.getAllLeaves(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch leaves');
    }
  }
);

export const fetchPayrolls = createAsyncThunk(
  'admin/fetchPayrolls',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_payrollAPI.getPayrolls(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch payrolls');
    }
  }
);

export const fetchProjects = createAsyncThunk(
  'admin/fetchProjects',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_projectAPI.getAllProjects(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch projects');
    }
  }
);

export const fetchReports = createAsyncThunk(
  'admin/fetchReports',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_reportAPI.getAllReports(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reports');
    }
  }
);

export const fetchSalaries = createAsyncThunk(
  'admin/fetchSalaries',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_salaryAPI.getAllSalaries(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch salaries');
    }
  }
);

export const fetchTasks = createAsyncThunk(
  'admin/fetchTasks',
  async (params, { rejectWithValue }) => {
    try {
      const response = await admin_taskAPI.getAllTasks(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  }
);

export const fetchDashboardStats = createAsyncThunk(
  'admin/fetchDashboardStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await admin_dashboardAPI.getDashboardStats();
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dashboard stats');
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    attendance: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    employees: {
      data: [],
      departments: [],
      loading: false,
      error: null,
    },
    leaves: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    payrolls: {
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
    reports: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    salaries: {
      data: [],
      stats: {},
      loading: false,
      error: null,
    },
    tasks: {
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
    clearError: (state) => {
      Object.keys(state).forEach(key => {
        if (state[key].error) state[key].error = null;
      });
    },
    resetAdminState: (state) => {
      Object.keys(state).forEach(key => {
        state[key] = adminSlice.getInitialState()[key];
      });
    },
  },
  extraReducers: (builder) => {
    builder
      // Attendance
      .addCase(fetchAttendance.pending, (state) => {
        state.attendance.loading = true;
        state.attendance.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.attendance.loading = false;
        state.attendance.data = action.payload.data || [];
        state.attendance.stats = action.payload.stats || {};
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.attendance.loading = false;
        state.attendance.error = action.payload;
      })
      
      // Employees
      .addCase(fetchEmployees.pending, (state) => {
        state.employees.loading = true;
        state.employees.error = null;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.employees.loading = false;
        state.employees.data = action.payload.data || [];
        state.employees.departments = action.payload.departments || [];
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.employees.loading = false;
        state.employees.error = action.payload;
      })
      
      // Dashboard
      .addCase(fetchDashboardStats.pending, (state) => {
        state.dashboard.loading = true;
        state.dashboard.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.dashboard.loading = false;
        state.dashboard.stats = action.payload.stats || {};
        state.dashboard.recentActivities = action.payload.recentActivities || [];
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.dashboard.loading = false;
        state.dashboard.error = action.payload;
      });
  },
});

export const { clearError, resetAdminState } = adminSlice.actions;
export default adminSlice.reducer;