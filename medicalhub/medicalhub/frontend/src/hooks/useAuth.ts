import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, AuthUser } from '../stores/authStore';
import { authApi, LoginDto, RegisterDto } from '../api/endpoints';
import type { AxiosError } from 'axios';

interface ApiError {
  message: string;
  code?: string;
}

const extractError = (err: unknown): string => {
  const axiosErr = err as AxiosError<ApiError>;
  return axiosErr.response?.data?.message || axiosErr.message || 'An unexpected error occurred.';
};

/** Role-to-dashboard-path map */
const ROLE_DASHBOARD_PATHS: Record<string, string> = {
  patient: '/patient',
  doctor: '/doctor',
  nurse: '/nurse',
  pharmacist: '/pharmacist',
  clinicAdmin: '/clinic-admin',
  superAdmin: '/super-admin',
};

export function useAuth() {
  const { user, isAuthenticated, setAuth, logout: storeLogout } = useAuthStore();
  const navigate = useNavigate();

  const login = useCallback(
    async (dto: LoginDto): Promise<void> => {
      const { data } = await authApi.login(dto);
      const { user: rawUser, tokens } = data.data;
      const authUser = rawUser as AuthUser;
      setAuth(authUser, tokens.accessToken, tokens.refreshToken);

      const dashboardPath = ROLE_DASHBOARD_PATHS[authUser.role] || '/';
      navigate(dashboardPath, { replace: true });
    },
    [setAuth, navigate]
  );

  const register = useCallback(
    async (dto: RegisterDto): Promise<void> => {
      const { data } = await authApi.register(dto);
      const { user: rawUser, tokens } = data.data;
      const authUser = rawUser as AuthUser;
      setAuth(authUser, tokens.accessToken, tokens.refreshToken);
      navigate('/patient', { replace: true });
    },
    [setAuth, navigate]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed with local logout even if server call fails
    } finally {
      storeLogout();
      navigate('/login', { replace: true });
    }
  }, [storeLogout, navigate]);

  return {
    user,
    isAuthenticated,
    login,
    register,
    logout,
    extractError,
  };
}
