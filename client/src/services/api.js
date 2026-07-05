import axios from 'axios';

const API_BASE_URL = 'http://localhost:4550/api';

const api = axios.create({
  baseURL: API_BASE_URL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skillswap_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('skillswap_token');
      localStorage.removeItem('skillswap_user');
      if (!window.location.pathname.match(/\/(login|register|)$/)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
