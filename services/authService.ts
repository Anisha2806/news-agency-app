import { API_CONFIG } from '@/config/api';
import apiClient, { tokenService } from '@/services/api';

/* =========================
   Types
========================= */
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  role?: 'admin' | 'reporter' | 'user';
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

/* =========================
   Auth Service
========================= */
export const authService = {
  /* ---------- Admin Login (JWT) ---------- */
  async adminLogin(credentials: LoginCredentials): Promise<LoginResponse> {
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await apiClient.post<LoginResponse>(
      API_CONFIG.ENDPOINTS.LOGIN_ADMIN,
      formData.toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    await tokenService.saveToken(response.data.access_token);
    return response.data;
  },

  /* ---------- Reporter Login (JWT) ---------- */
  async loginReporter(credentials: LoginCredentials): Promise<LoginResponse> {
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await apiClient.post<LoginResponse>(
      API_CONFIG.ENDPOINTS.LOGIN_REPORTER,
      formData,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    await tokenService.saveToken(response.data.access_token);
    return response.data;
  },

  /* ---------- User Login (NO JWT) ---------- */
  async loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
  const formData = new URLSearchParams();
  formData.append('username', credentials.username);
  formData.append('password', credentials.password);

  const response = await apiClient.post<LoginResponse>(
    API_CONFIG.ENDPOINTS.LOGIN_USER,
    formData.toString(),
    {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  // OPTIONAL: save token if you want user-auth later
  await tokenService.saveToken(response.data.access_token);

  return response.data;
}
,

  /* ---------- Register normal user ---------- */
  async register(data: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      API_CONFIG.ENDPOINTS.REGISTER,
      data
    );
    return response.data;
  },

  /* ---------- Register reporter (Admin JWT protected) ---------- */
  async registerReporter(data: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<RegisterResponse>(
      API_CONFIG.ENDPOINTS.REGISTER_REPORTER,
      data
    );
    return response.data;
  },

  /* ---------- Logout ---------- */
  async logout(): Promise<void> {
    await tokenService.removeToken();
  },

  /* ---------- Auth check ---------- */
  async isAuthenticated(): Promise<boolean> {
    return tokenService.hasToken();
  },
};
