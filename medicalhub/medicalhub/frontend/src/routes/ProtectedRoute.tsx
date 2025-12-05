import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import type { Role } from '../stores/authStore';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

/**
 * Guards routes that require authentication and optionally specific roles.
 * Redirects unauthenticated users to /login with `from` in state
 * so they can be returned after login.
 */
export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role as Role)) {
    // User is logged in but lacks the required role — redirect to their dashboard
    const rolePaths: Record<string, string> = {
      patient: '/patient',
      doctor: '/doctor',
      nurse: '/nurse',
      pharmacist: '/pharmacist',
      clinicAdmin: '/clinic-admin',
      superAdmin: '/super-admin',
    };
    return <Navigate to={rolePaths[user.role] || '/'} replace />;
  }

  return <Outlet />;
}
