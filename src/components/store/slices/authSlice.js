// frontend/src/components/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../../../api/axios';

// Helper function to clear auth data
const clearAuthData = () => {
  console.log('🗑️ Clearing all auth data from storage');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('persist:auth');
  localStorage.removeItem('persist:root');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
};

// Helper function to set auth data
const setAuthData = (token, user) => {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      console.log('📤 Sending login request to backend...');
      console.log('Credentials:', { email: credentials.email, password: '[HIDDEN]' });

      const response = await axios.post('/api/auth/login', credentials);
      console.log('📥 Backend response:', {
        status: response.status,
        statusText: response.statusText,
        data: response.data
      });

      // CRITICAL FIX: Check if response indicates success
      if (response.data && response.data.success === true) {
        const { token, user } = response.data;

        // Clear Redux persist cache to avoid stale user data
        console.log('🗑️ Clearing Redux persist cache...');
        localStorage.removeItem('persist:auth');
        localStorage.removeItem('persist:root');

        // Store fresh auth data
        console.log('💾 Storing fresh auth data in localStorage...');
        setAuthData(token, user);

        console.log('✅ Authentication successful', {
          email: user.email,
          role: user.role
        });

        return response.data; // Return the entire response data
      } else {
        // If success is false or not present, treat as failure
        console.log('❌ Backend returned success: false or missing');
        return rejectWithValue(response.data?.message || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login request failed:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });

      // Clear any existing auth data on error
      clearAuthData();

      // Handle different error formats
      let errorMessage = 'Login failed. Please check your credentials.';

      if (error.response?.status === 401) {
        errorMessage = error.response?.data?.message || 'Invalid email or password.';
      } else if (error.response?.status === 403) {
        errorMessage = error.response?.data?.message || 'Account not active. Please contact administrator.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message.includes('Network Error')) {
        errorMessage = 'Cannot connect to server. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return rejectWithValue(errorMessage);
    }
  }
);

export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      console.log('📤 Sending registration request...');
      const response = await axios.post('/api/auth/register', userData);
      console.log('📥 Registration response:', response.data);

      return response.data;
    } catch (error) {
      console.error('❌ Registration error:', error.response?.data || error.message);

      const errorMessage = error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.msg ||
        error.message ||
        'Registration failed';

      return rejectWithValue(errorMessage);
    }
  }
);

export const getProfile = createAsyncThunk(
  'auth/getProfile',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('❌ No token found in localStorage');
        return rejectWithValue('No authentication token found');
      }

      console.log('📤 Fetching user profile...');
      const response = await axios.get('/api/auth/me');
      console.log('✅ Profile fetched successfully:', response.data);

      return response.data;
    } catch (error) {
      console.error('❌ Get profile error:', error.response?.data || error.message);

      // If unauthorized, clear stored data
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('🔄 Clearing auth data due to 401/403 response');
        clearAuthData();
      }

      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Failed to load profile';

      return rejectWithValue(errorMessage);
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      console.log('📤 Logging out...');
      await axios.post('/api/auth/logout');
      console.log('✅ Logout API call successful');
    } catch (error) {
      console.warn('⚠️ Logout API error (proceeding to clear local data):', error.message);
      // Continue with clearing local data even if API call fails
    } finally {
      // Always clear local storage and state
      clearAuthData();

      // Dispatch logout action to clear Redux state
      dispatch(logout());

      console.log('✅ Local auth data cleared successfully');
      return { success: true };
    }
  }
);

export const updateUser = createAsyncThunk(
  'auth/updateUser',
  async (userData, { rejectWithValue }) => {
    try {
      console.log('📤 Updating user profile...', userData);
      const response = await axios.put('/api/auth/me', userData);
      console.log('✅ Profile update response:', response.data);

      // Update localStorage if user data changed
      if (response.data.user) {
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        const updatedUser = { ...currentUser, ...response.data.user };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }

      return response.data;
    } catch (error) {
      console.error('❌ Update profile error:', error.response?.data || error.message);

      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Failed to update profile';

      return rejectWithValue(errorMessage);
    }
  }
);

// Initialize auth state from localStorage
const initializeAuthState = () => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  let user = null;

  try {
    if (userStr) {
      user = JSON.parse(userStr);
    }
  } catch (error) {
    console.error('❌ Error parsing user from localStorage:', error);
    localStorage.removeItem('user');
  }

  console.log('🔄 Initializing auth state from localStorage:', {
    hasToken: !!token,
    hasUser: !!user,
    userEmail: user?.email,
    userRole: user?.role
  });

  // Validate the stored user data
  const isValidUser = user && user.id && user.email && user.role;

  return {
    user: isValidUser ? user : null,
    token: token && isValidUser ? token : null,
    isAuthenticated: !!token && isValidUser,
    loading: false,
    error: null,
    initialized: false // Start as false, will be set to true after initialization
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: initializeAuthState(),
  reducers: {
    logout: (state) => {
      console.log('🔐 Logout action triggered');
      clearAuthData();

      // Also clear Redux persist to prevent stale data rehydration
      console.log('🗑️ Clearing Redux persist cache');
      localStorage.removeItem('persist:auth');
      localStorage.removeItem('persist:root');

      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.initialized = true;
      console.log('✅ Redux auth state cleared completely');
    },
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;

      // Update localStorage
      if (action.payload) {
        localStorage.setItem('user', JSON.stringify(action.payload));
      }
    },
    setToken: (state, action) => {
      state.token = action.payload;
      state.isAuthenticated = true;
      localStorage.setItem('token', action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
        state.initialized = true;

        console.log('✅ Login fulfilled - Redux state updated:', {
          email: state.user?.email,
          role: state.user?.role,
          isAuthenticated: state.isAuthenticated
        });
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.initialized = true;
        console.log('❌ Login failed in Redux:', action.payload);
      })

      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        // If registration includes auto-login
        if (action.payload.token && action.payload.user) {
          state.isAuthenticated = true;
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.initialized = true;

          // Update localStorage
          setAuthData(action.payload.token, action.payload.user);
          console.log('✅ Registration successful with auto-login');
        }
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.log('❌ Registration failed:', action.payload);
      })

      // Get Profile
      .addCase(getProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.initialized = true; // Mark as initialized
        state.error = null;

        // Update localStorage
        if (action.payload.user) {
          localStorage.setItem('user', JSON.stringify(action.payload.user));
        }
        console.log('✅ Profile loaded successfully in Redux');
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.token = null;
        state.initialized = true;

        if (action.payload !== 'No authentication token found') {
          state.error = action.payload;
        }
        console.log('❌ Profile load failed:', action.payload);
      });
  }
});

// Export all actions
export const {
  logout,
  clearError,
  setUser,
  setToken
} = authSlice.actions;

// Selectors
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthInitialized = (state) => state.auth.initialized;
export const selectUserRole = (state) => state.auth.user?.role;

export default authSlice.reducer;