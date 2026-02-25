// frontend/src/utils/auth.js - Add this new file
export const checkAuth = async () => {
  const token = localStorage.getItem('token');
  if (!token) return false;
  
  try {
    // You can add additional validation here if needed
    const userStr = localStorage.getItem('user');
    if (!userStr) return false;
    
    const user = JSON.parse(userStr);
    return user && user.id && user.email && user.role;
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
};

export const getUserRole = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    const user = JSON.parse(userStr);
    return user?.role?.toLowerCase().trim();
  } catch (error) {
    console.error('Get user role error:', error);
    return null;
  }
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('persist:auth');
  localStorage.removeItem('persist:root');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
};