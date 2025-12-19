import { Platform } from 'react-native';

// API Configuration
// Automatically selects the correct URL based on platform
const getBaseURL = (): string => {
  // For web, use localhost
  if (Platform.OS === 'web') {
    return 'http://localhost:8000';
  }
  
  // For Android emulator, use special IP
  if (Platform.OS === 'android') {
    // Android emulator uses 10.0.2.2 to access host machine's localhost
    // For physical Android device, you need to use your computer's IP address
    // Change this to your computer's local IP if testing on physical device
    // Example: return 'http://192.168.1.100:8000';
    return 'http://10.0.2.2:8000';
  }
  
  // For iOS simulator, use localhost
  if (Platform.OS === 'ios') {
    return 'http://localhost:8000';
  }
  
  // Default fallback
  return 'http://localhost:8000';
};

export const API_CONFIG = {
  // Automatically configured based on platform
  // For physical devices, you may need to manually set this to your computer's IP
  // Example: BASE_URL: 'http://192.168.1.100:8000',
  BASE_URL: getBaseURL(),

  ENDPOINTS: {
    // News endpoints
    NEWS_LIST: '/news',
    NEWS_DETAIL: (id: number) => `/news/${id}`,
    POST_NEWS: '/reporter/news',

    // Auth endpoints
    REPORTER_LOGIN: '/login/reporter',
    USER_LOGIN: (username: string, password: string) =>
      `/login/user?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`,
    REGISTER: '/register',
    REGISTER_REPORTER: '/admin/register-reporter', // Admin/Reporter only

    // Static / uploads
    UPLOADS: (path: string) => `/uploads/${path}`,
  },

  TIMEOUT: 10000, // 10 seconds
};

// Helper to get full URL
export const getFullUrl = (path: string): string => {
  return `${API_CONFIG.BASE_URL}${path}`;
};

