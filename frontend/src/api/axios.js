import axios from 'axios';
import { getToken } from '../utils/authStorage';

const apiBaseURL = import.meta.env.VITE_API_URL
  || (import.meta.env.PROD ? 'https://skill-exchange-ki65.onrender.com/api' : '/api');

const api = axios.create({
  baseURL: apiBaseURL,
});

// Add a request interceptor to attach the JWT token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
