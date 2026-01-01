import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000';
const API_URL = 'https://7ef700df131a.ngrok-free.app';
console.log('DEBUG: Hardcoded API_URL:', API_URL);

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
  withCredentials: true,
});

// Add token to requests
apiClient.interceptors.request.use(async (config) => {
  console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.Cookie = `better-auth.session_token=${token}`;
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await SecureStore.deleteItemAsync('auth_token');
      // Navigate to login
    }
    return Promise.reject(error);
  }
);
