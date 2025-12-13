import { useEffect, useState } from 'react';
import { Calendar, Users, Video, BarChart2 } from 'lucide-react';
import { StatCard } from '../../components/shared/StatCard';
import { analyticsApi, appointmentApi } from '../../api/endpoints';
import { useAuthStore } from '../../stores/authStore';
import { Link } from 'react-router-dom';

interface Stats {
  todayAppointments: number;
  pendingAppointments: number;
  totalConsultationsCompleted: number;
  totalPatientsServed: number;
  weeklyRevenue: number;
}

export function DoctorDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [todayQueue, setTodayQueue] = useState<unknown[]>([]);

  useEffect(() => {
    analyticsApi.doctorStats().then(({ data }) => {
      setStats((data as { data: Stats }).data);
    });

    const today = new Date();
    const from = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const to = new Date(today.setHours(23, 59, 59, 999)).toISOString();
    appointmentApi.list({ from, to, status: 'confirmed', limit: 10 }).then(({ data }) => {
      setTodayQueue((data as { data: { appointments: unknown[] } }).data.appointments);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, Dr. {user?.lastName} 🩺
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Today's Appointments"
          value={stats?.todayAppointments ?? '—'}
          icon={Calendar}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pendingAppointments ?? '—'}
          icon={Users}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
        <StatCard
          title="Consultations (Total)"
          value={stats?.totalConsultationsCompleted ?? '—'}
          icon={Video}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <StatCard
          title="Weekly Revenue"
          value={stats ? `₦${stats.weeklyRevenue.toLocaleString()}` : '—'}
          icon={BarChart2}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
      </div>

      {/* Today's queue */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Today's Patient Queue</h2>
          <Link to="/doctor/queue" className="text-sm text-blue-600 hover:underline">
            Full queue
          </Link>
        </div>

        {todayQueue.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No appointments scheduled for today.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {todayQueue.map((apt: unknown) => {
              const a = apt as {
                _id: string;
                patientId: { firstName: string; lastName: string };
                scheduledAt: string;
                reason: string;
                type: string;
              };
              return (
                <li key={a._id} className="flex items-center gap-4 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold flex-shrink-0">
                    {a.patientId?.firstName?.[0]}{a.patientId?.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      {a.patientId?.firstName} {a.patientId?.lastName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{a.reason}</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(a.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <Link
                    to={`/doctor/consultations?appointmentId=${a._id}`}
                    className="text-xs font-medium text-blue-600 hover:underline ml-2"
                  >
                    Start
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
