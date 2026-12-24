
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('intellibank_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Save authentication response
const saveAuthResponse = (data) => {
  if (data.token) {
    sessionStorage.setItem('intellibank_token', data.token);

    const userDetails = { ...data };
    delete userDetails.token;

    sessionStorage.setItem(
      'intellibank_user',
      JSON.stringify(userDetails)
    );
  }

  return data;
};

// Customer Login
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return saveAuthResponse(response.data);
};

// Customer Registration
export const register = async (customerData) => {
  const response = await api.post('/auth/register', customerData);
  return saveAuthResponse(response.data);
};

// Get current user
export const getCurrentUser = () => {
  try {
    const user = sessionStorage.getItem('intellibank_user');
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

// Logout
export const logout = () => {
  sessionStorage.removeItem('intellibank_token');
  sessionStorage.removeItem('intellibank_user');
};

export default api;
