import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { authService, LoginCredentials } from '@/services/authService';
import { tokenService } from '@/services/api';

/* -------------------- Types -------------------- */
interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;

  // Reporter (JWT)
  loginReporter: (credentials: LoginCredentials) => Promise<void>;

  // User (no JWT)
  loginUser: (credentials: LoginCredentials) => Promise<void>;

  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

/* -------------------- Provider -------------------- */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  /* -------- Check auth on app load -------- */
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const hasToken = await tokenService.hasToken();
      setIsAuthenticated(hasToken);
    } catch (error) {
      console.error('Error checking auth status:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  /* -------- Reporter Login (JWT) -------- */
  const loginReporter = async (credentials: LoginCredentials) => {
    try {
      await authService.loginReporter(credentials);
      setIsAuthenticated(true);
    } catch (error) {
      setIsAuthenticated(false);
      throw error;
    }
  };

  /* -------- User Login (NO JWT) -------- */
  const loginUser = async (credentials: LoginCredentials) => {
    try {
      await authService.loginUser(credentials);
      // ❗ user login does NOT set authenticated token state
    } catch (error) {
      throw error;
    }
  };

  /* -------- Logout -------- */
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      setIsAuthenticated(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        loginReporter,
        loginUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* -------------------- Hook -------------------- */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
