import { useEffect, useState } from 'react';
import { Building2, Users, Stethoscope, DollarSign } from 'lucide-react';
import { StatCard } from '../../components/shared/StatCard';
import { analyticsApi } from '../../api/endpoints';
import { Link } from 'react-router-dom';

interface PlatformStats {
  totalClinics: number;
  activeClinics: number;
  totalUsers: number;
  totalDoctors: number;
  totalPatients: number;
  monthlyRevenue: number;
  newClinicsThisMonth: number;
}

export function SuperAdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    analyticsApi.platformStats().then(({ data }) => {
      setStats((data as { data: PlatformStats }).data);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-slate-500 text-sm mt-1">MedicalHub — Super Admin Control Panel</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Clinics"
          value={stats?.totalClinics ?? '—'}
          subtitle={`${stats?.newClinicsThisMonth ?? 0} new this month`}
          icon={Building2}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Registered Doctors"
          value={stats?.totalDoctors ?? '—'}
          icon={Stethoscope}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <StatCard
          title="Total Users"
          value={stats?.totalUsers ?? '—'}
          subtitle={`${stats?.totalPatients ?? 0} patients`}
          icon={Users}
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Clinic Management', path: '/super-admin/clinics', desc: 'Onboard and manage all clinics' },
          { label: 'Doctor Approvals', path: '/super-admin/approvals', desc: 'Review and approve doctor licenses' },
          { label: 'User Management', path: '/super-admin/users', desc: 'View all platform users' },
          { label: 'Subscription Plans', path: '/super-admin/subscriptions', desc: 'Manage clinic subscription tiers' },
          { label: 'Platform Analytics', path: '/super-admin/analytics', desc: 'In-depth platform metrics' },
          { label: 'Audit Logs', path: '/super-admin/logs', desc: 'System event and access logs' },
        ].map(({ label, path, desc }) => (
          <Link
            key={path}
            to={path}
            className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow"
          >
            <h3 className="font-semibold text-slate-800">{label}</h3>
            <p className="text-sm text-slate-400 mt-1">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
