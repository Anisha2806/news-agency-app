import { API_CONFIG } from '@/config/api';
import axios, { AxiosError, AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'jwt_token';

/* -------------------- Axios instance -------------------- */
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
});

/* -------------------- Token helpers -------------------- */
const getToken = async (): Promise<string | null> => {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(TOKEN_KEY);
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
};

const saveToken = async (token: string): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  } catch {}
};

const removeToken = async (): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {}
};

/* -------------------- Public route check -------------------- */
const isPublicEndpoint = (url: string): boolean => {
  const clean = url.split('?')[0];

  return (
    clean === API_CONFIG.ENDPOINTS.LOGIN_USER ||
    clean === API_CONFIG.ENDPOINTS.LOGIN_REPORTER ||
    clean === API_CONFIG.ENDPOINTS.LOGIN_ADMIN ||
    clean === API_CONFIG.ENDPOINTS.REGISTER ||
    clean === API_CONFIG.ENDPOINTS.NEWS_LIST ||        // '/news'
    clean.startsWith('/news/')                         // '/news/{id}'
  );
};


/* -------------------- Request interceptor -------------------- */
apiClient.interceptors.request.use(async (config) => {
  const url = config.url ?? '';

  if (!isPublicEndpoint(url)) {
    const token = await getToken();

    if (token) {
      // ✅ Correct Axios v1–safe way
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  }

  return config;
});


/* -------------------- Response interceptor -------------------- */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const url = error.config?.url ?? '';

    if (status === 401 && !isPublicEndpoint(url)) {
      await removeToken();
    }

    return Promise.reject(error);
  }
);

/* -------------------- Token service -------------------- */
export const tokenService = {
  saveToken,
  getToken,
  removeToken,
  async hasToken(): Promise<boolean> {
    return !!(await getToken());
  },
};

export default apiClient;
