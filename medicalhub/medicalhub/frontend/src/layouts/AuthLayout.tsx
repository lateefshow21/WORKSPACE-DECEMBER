import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const ROLE_PATHS: Record<string, string> = {
  patient: '/patient',
  doctor: '/doctor',
  nurse: '/nurse',
  pharmacist: '/pharmacist',
  clinicAdmin: '/clinic-admin',
  superAdmin: '/super-admin',
};

export function AuthLayout() {
  const { isAuthenticated, user } = useAuthStore();

  // Already logged in — redirect to their dashboard
  if (isAuthenticated && user) {
    return <Navigate to={ROLE_PATHS[user.role] || '/'} replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-3">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">MedicalHub</h1>
          <p className="text-slate-500 text-sm mt-1">Modern telemedicine platform</p>
        </div>

        {/* Auth form card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
