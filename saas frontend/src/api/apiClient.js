import axios from 'axios';

const API = axios.create({
  // Use 127.0.0.1 instead of localhost to avoid potential Windows/Node delay issues
  baseURL: 'http://127.0.0.1:8000/api', 
});

// Automatically attach JWT token to every request
API.interceptors.request.use((config) => {
  // CHANGED: Match the key name used in Login.jsx
  const token = localStorage.getItem('access'); 
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle expired tokens
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // CHANGED: Match the key name
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;