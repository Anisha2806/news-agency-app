import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_CONFIG } from '@/config/api';
import * as SecureStore from 'expo-secure-store';

// Token storage keys
const TOKEN_KEY = 'jwt_token';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
apiClient.interceptors.request.use(
  async (config) => {
    // Skip token for public endpoints
    const publicEndpoints = ['/register', '/login/user', '/news'];
    const isPublicEndpoint = publicEndpoints.some(endpoint => config.url?.includes(endpoint));
    
    if (!isPublicEndpoint) {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.warn('Failed to retrieve token from SecureStore:', error);
        // Continue without token for public endpoints or if SecureStore fails
      }
    }
    
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`, {
      data: config.data,
      params: config.params,
      isPublic: isPublicEndpoint,
    });
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.log(`API Success: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.status);
    return response;
  },
  async (error: AxiosError) => {
    console.error(`API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message,
      code: error.code,
    });
    if (error.response?.status === 401) {
      // Token expired or invalid - clear it
      try {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      } catch (storeError) {
        console.warn('Failed to delete token from SecureStore:', storeError);
      }
    }
    return Promise.reject(error);
  }
);

// Token management
export const tokenService = {
  async saveToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to save token to SecureStore:', error);
      throw error;
    }
  },

  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to get token from SecureStore:', error);
      return null;
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch (error) {
      console.warn('Failed to remove token from SecureStore:', error);
    }
  },

  async hasToken(): Promise<boolean> {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      return token !== null;
    } catch (error) {
      console.warn('Failed to check token in SecureStore:', error);
      return false;
    }
  },
};

export default apiClient;

