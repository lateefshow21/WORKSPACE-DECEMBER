import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import type { Role } from '../../stores/authStore';
import {
  Calendar,
  Home,
  FileText,
  Users,
  Settings,
  Package,
  BarChart2,
  ClipboardList,
  Bell,
  Pill,
  Video,
  X,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

const NAV_ITEMS: Record<Role, NavItem[]> = {
  patient: [
    { label: 'Dashboard', path: '/patient', icon: Home },
    { label: 'My Appointments', path: '/patient/appointments', icon: Calendar },
    { label: 'Book Appointment', path: '/patient/appointments/book', icon: Calendar },
    { label: 'Consultations', path: '/patient/consultations', icon: Video },
    { label: 'Prescriptions', path: '/patient/prescriptions', icon: Pill },
    { label: 'Pharmacy Orders', path: '/patient/pharmacy', icon: Package },
    { label: 'Lab Results', path: '/patient/labs', icon: ClipboardList },
    { label: 'Medical Records', path: '/patient/records', icon: FileText },
    { label: 'Notifications', path: '/patient/notifications', icon: Bell },
    { label: 'Profile & Settings', path: '/patient/settings', icon: Settings },
  ],
  doctor: [
    { label: 'Dashboard', path: '/doctor', icon: Home },
    { label: 'My Schedule', path: '/doctor/schedule', icon: Calendar },
    { label: 'Patient Queue', path: '/doctor/queue', icon: Users },
    { label: 'Consultations', path: '/doctor/consultations', icon: Video },
    { label: 'Write Prescription', path: '/doctor/prescriptions/write', icon: Pill },
    { label: 'Patient Profiles', path: '/doctor/patients', icon: FileText },
    { label: 'Lab Orders', path: '/doctor/labs', icon: ClipboardList },
    { label: 'Earnings', path: '/doctor/earnings', icon: BarChart2 },
    { label: 'Availability', path: '/doctor/availability', icon: Calendar },
    { label: 'Profile & License', path: '/doctor/profile', icon: Settings },
  ],
  nurse: [
    { label: 'Dashboard', path: '/nurse', icon: Home },
    { label: 'Triage Queue', path: '/nurse/triage', icon: Users },
    { label: 'Patient Check-in', path: '/nurse/check-in', icon: ClipboardList },
    { label: 'Vitals Upload', path: '/nurse/vitals', icon: FileText },
    { label: 'Pre-consult Notes', path: '/nurse/notes', icon: FileText },
    { label: 'Assigned Patients', path: '/nurse/patients', icon: Users },
    { label: 'Task List', path: '/nurse/tasks', icon: ClipboardList },
    { label: 'Notifications', path: '/nurse/notifications', icon: Bell },
    { label: 'Profile', path: '/nurse/profile', icon: Settings },
  ],
  pharmacist: [
    { label: 'Dashboard', path: '/pharmacist', icon: Home },
    { label: 'Prescription Queue', path: '/pharmacist/queue', icon: Pill },
    { label: 'Verify Rx', path: '/pharmacist/verify', icon: ClipboardList },
    { label: 'Dispense', path: '/pharmacist/dispense', icon: Package },
    { label: 'Delivery Tracking', path: '/pharmacist/delivery', icon: Package },
    { label: 'Inventory', path: '/pharmacist/inventory', icon: Package },
    { label: 'Stock Alerts', path: '/pharmacist/stock-alerts', icon: Bell },
    { label: 'Notifications', path: '/pharmacist/notifications', icon: Bell },
    { label: 'Profile', path: '/pharmacist/profile', icon: Settings },
  ],
  clinicAdmin: [
    { label: 'Dashboard', path: '/clinic-admin', icon: Home },
    { label: 'Clinic Schedule', path: '/clinic-admin/schedule', icon: Calendar },
    { label: 'Appointments', path: '/clinic-admin/appointments', icon: Calendar },
    { label: 'Staff Management', path: '/clinic-admin/staff', icon: Users },
    { label: 'Patient Registration', path: '/clinic-admin/patients', icon: Users },
    { label: 'Billing', path: '/clinic-admin/billing', icon: BarChart2 },
    { label: 'Analytics', path: '/clinic-admin/analytics', icon: BarChart2 },
    { label: 'Clinic Settings', path: '/clinic-admin/settings', icon: Settings },
  ],
  superAdmin: [
    { label: 'Dashboard', path: '/super-admin', icon: Home },
    { label: 'Clinics', path: '/super-admin/clinics', icon: Users },
    { label: 'Doctor Approvals', path: '/super-admin/approvals', icon: ClipboardList },
    { label: 'User Management', path: '/super-admin/users', icon: Users },
    { label: 'Subscriptions', path: '/super-admin/subscriptions', icon: Package },
    { label: 'Platform Analytics', path: '/super-admin/analytics', icon: BarChart2 },
    { label: 'Revenue', path: '/super-admin/revenue', icon: BarChart2 },
    { label: 'System Settings', path: '/super-admin/settings', icon: Settings },
    { label: 'Audit Logs', path: '/super-admin/logs', icon: FileText },
  ],
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuthStore();
  const navItems = user ? NAV_ITEMS[user.role] || [] : [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed md:relative z-30 md:z-auto
          inset-y-0 left-0 w-64
          bg-white border-r border-slate-200
          flex flex-col
          transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">MH</span>
            </div>
            <span className="font-bold text-slate-900 text-sm">MedicalHub</span>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1 rounded-md hover:bg-slate-100"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* User badge */}
        {user && (
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              {user.role.replace(/([A-Z])/g, ' $1').trim()}
            </p>
            <p className="text-sm font-semibold text-slate-800 mt-0.5 truncate">
              {user.firstName} {user.lastName}
            </p>
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === `/patient` || path === `/doctor` || path.endsWith('-admin') || path.endsWith('/nurse') || path.endsWith('/pharmacist')}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
