import { useEffect, useState } from 'react';
import { Users, Calendar, BarChart2, DollarSign } from 'lucide-react';
import { StatCard } from '../../components/shared/StatCard';
import { clinicApi } from '../../api/endpoints';
import { useAuthStore } from '../../stores/authStore';

interface ClinicStats {
  totalStaff: number;
  todayAppointments: number;
  monthlyAppointments: number;
  monthlyRevenue: number;
  activePatients: number;
}

export function ClinicAdminDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<ClinicStats | null>(null);

  useEffect(() => {
    if (!user?.clinicId) return;
    clinicApi.getStats(user.clinicId).then(({ data }) => {
      setStats((data as { data: ClinicStats }).data);
    });
  }, [user?.clinicId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Clinic Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your clinic operations and staff</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Staff"
          value={stats?.totalStaff ?? '—'}
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Today's Appointments"
          value={stats?.todayAppointments ?? '—'}
          icon={Calendar}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <StatCard
          title="Monthly Appointments"
          value={stats?.monthlyAppointments ?? '—'}
          icon={BarChart2}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
        <StatCard
          title="Monthly Revenue"
          value={stats ? `₦${stats.monthlyRevenue.toLocaleString()}` : '—'}
          icon={DollarSign}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800 mb-3">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { label: 'Manage Staff', path: '/clinic-admin/staff' },
              { label: 'Register Patient', path: '/clinic-admin/patients' },
              { label: 'View Schedule', path: '/clinic-admin/schedule' },
              { label: 'Billing & Collections', path: '/clinic-admin/billing' },
            ].map(({ label, path }) => (
              <a
                key={path}
                href={path}
                className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors"
              >
                {label} →
              </a>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-800 mb-3">Active Patients (30d)</h2>
          <div className="flex items-center justify-center h-24">
            <span className="text-5xl font-bold text-blue-600">
              {stats?.activePatients ?? '—'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
