import axios, { AxiosInstance, AxiosError } from 'axios';
import { getToken,clearAuth } from './auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

/**
 * Create axios instance with default config
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor: Attach JWT token to requests
 */
apiClient.interceptors.request.use(
  (config) => {
    console.log('🚀 API Request:', config.method?.toUpperCase(), config.url);
    console.log('📍 Base URL:', config.baseURL);
    console.log('📦 Request data:', config.data);
    
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn('⚠️ No token found for request:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

/**
 * Response interceptor: Handle errors and token expiration
 */
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.config.url);
    console.log('📥 Response data:', response.data);
    return response;
  },
  (error: AxiosError) => {
    console.error('❌ API Error:', error.message);
    console.error('📍 Request URL:', error.config?.url);
    console.error('📊 Status:', error.response?.status);
    console.error('📦 Response data:', error.response?.data);
    console.error('🔍 Full error:', error);
    
    if (error.response?.status === 401) {
      console.error('401 Unauthorized - Token may be expired or invalid');
      
      // Only logout if not already on login page
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      if (!currentPath.includes('/auth/login') && !currentPath.includes('/auth/register')) {
        clearAuth();
        if (typeof window !== 'undefined') {
          // Use router if available, otherwise use window.location
          window.location.href = '/auth/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;

