import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Menu, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../api/endpoints';

interface TopNavProps {
  onMenuClick: () => void;
}

export function TopNav({ onMenuClick }: TopNavProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } finally {
      logout();
      navigate('/login', { replace: true });
    }
  };

  const settingsPath: Record<string, string> = {
    patient: '/patient/settings',
    doctor: '/doctor/profile',
    nurse: '/nurse/profile',
    pharmacist: '/pharmacist/profile',
    clinicAdmin: '/clinic-admin/settings',
    superAdmin: '/super-admin/settings',
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      {/* Left: menu toggle */}
      <button
        onClick={onMenuClick}
        className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 md:hidden"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Right: notification + user dropdown */}
      <div className="flex items-center gap-2 ml-auto">
        {/* Notification bell */}
        <Link
          to={`/${user?.role}/notifications`}
          className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500"
        >
          <Bell className="w-5 h-5" />
          {/* Unread badge — would be driven by useNotifications hook */}
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </Link>

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-slate-100 text-slate-700"
          >
            <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-xs">
              {user?.firstName[0]}{user?.lastName[0]}
            </div>
            <span className="hidden md:block text-sm font-medium">
              {user?.firstName}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-xl shadow-lg border border-slate-200 z-20 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-medium text-slate-900">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  <Link
                    to={settingsPath[user?.role || 'patient'] || '/'}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
