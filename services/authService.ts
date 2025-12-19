import apiClient, { tokenService } from './api';
import { API_CONFIG } from '@/config/api';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: 'user' | 'reporter';
}

export interface RegisterResponse {
  message: string;
}

export interface UserLoginResponse {
  success: boolean;
  redirect_to?: string;
}

export const authService = {
  /**
   * Login reporter and store JWT token
   */
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    // FastAPI OAuth2 expects form data
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await apiClient.post<LoginResponse>(
      API_CONFIG.ENDPOINTS.REPORTER_LOGIN,
      formData.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    // Store token securely
    await tokenService.saveToken(response.data.access_token);

    return response.data;
  },

  /**
   * Register a new user (public endpoint)
   */
  async register(data: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(API_CONFIG.ENDPOINTS.REGISTER, data);
    return response.data;
  },

  /**
   * Register a new reporter (requires JWT authentication - reporter only)
   */
  async registerReporter(data: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      API_CONFIG.ENDPOINTS.REGISTER_REPORTER,
      data
    );
    return response.data;
  },

  /**
   * Login regular user (no JWT expected from backend; returns success flag)
   */
  async loginUser(credentials: LoginCredentials): Promise<UserLoginResponse> {
    const response = await apiClient.get<UserLoginResponse>(
      API_CONFIG.ENDPOINTS.USER_LOGIN(credentials.username, credentials.password)
    );
    return response.data;
  },

  /**
   * Logout reporter and clear token
   */
  async logout(): Promise<void> {
    await tokenService.removeToken();
  },

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    return await tokenService.hasToken();
  },
};

