import Constants from 'expo-constants';
import { Platform } from 'react-native';

const getBaseURL = (): string => {
  if (Platform.OS === 'web') {
    return 'http://localhost:8000';
  }

  // Use the machine's IP address if available (for physical devices)
  if (Constants.expoConfig?.hostUri) {
    const host = Constants.expoConfig.hostUri.split(':')[0];
    return `http://${host}:8000`;
  }

  // Fallback for Android Emulator
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }

  return 'http://localhost:8000'; // iOS & fallback
};

export const API_URL = getBaseURL();

export const API_CONFIG = {
  BASE_URL: API_URL,
  TIMEOUT: 10000,

  ENDPOINTS: {
    // Auth
    LOGIN_USER: '/login/user',
    LOGIN_REPORTER: '/login/reporter',
    LOGIN_ADMIN: '/login/admin',

    REGISTER: '/register',
    REGISTER_REPORTER: '/admin/register-reporter',

    // News
    NEWS_LIST: '/news',
    NEWS_DETAIL: (id: number) => `/news/${id}`,
    POST_NEWS: '/reporter/news',
  },
};
