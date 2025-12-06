import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Pill, FileText, Video } from 'lucide-react';
import { StatCard } from '../../components/shared/StatCard';
import { useAuthStore } from '../../stores/authStore';
import { appointmentApi } from '../../api/endpoints';

interface UpcomingAppointment {
  _id: string;
  scheduledAt: string;
  status: string;
  reason: string;
  doctorId: { firstName: string; lastName: string };
  type: string;
}

export function PatientDashboard() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<UpcomingAppointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await appointmentApi.list({ status: 'confirmed', limit: 5 });
        setAppointments((data as { data: { appointments: UpcomingAppointment[] } }).data.appointments);
      } catch {
        // fail silently on dashboard
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Good morning, {user?.firstName} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-1">Here's your health overview for today.</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Upcoming Appointments"
          value={appointments.length}
          icon={Calendar}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Active Prescriptions"
          value="2"
          icon={Pill}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
        <StatCard
          title="Lab Results Pending"
          value="1"
          icon={FileText}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
        <StatCard
          title="Consultations (30d)"
          value="3"
          icon={Video}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/patient/appointments/book"
          className="flex items-center gap-4 p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors"
        >
          <Calendar className="w-8 h-8 flex-shrink-0" />
          <div>
            <p className="font-semibold">Book Appointment</p>
            <p className="text-blue-100 text-sm">Schedule a consultation with a doctor</p>
          </div>
        </Link>

        <Link
          to="/patient/consultations"
          className="flex items-center gap-4 p-5 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors"
        >
          <Video className="w-8 h-8 flex-shrink-0" />
          <div>
            <p className="font-semibold">Join Consultation</p>
            <p className="text-green-100 text-sm">Continue an active session</p>
          </div>
        </Link>
      </div>

      {/* Upcoming appointments */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading...</div>
        ) : appointments.length === 0 ? (
          <div className="p-8 text-center">
            <Calendar className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No upcoming appointments</p>
            <Link
              to="/patient/appointments/book"
              className="mt-3 inline-block text-sm text-blue-600 hover:underline"
            >
              Book your first appointment
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {appointments.map((apt) => (
              <li key={apt._id} className="flex items-center gap-4 px-5 py-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    Dr. {apt.doctorId?.firstName} {apt.doctorId?.lastName}
                  </p>
                  <p className="text-xs text-slate-400 truncate">{apt.reason}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs font-medium text-slate-700">
                    {new Date(apt.scheduledAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(apt.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span
                  className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                    apt.type === 'video'
                      ? 'bg-green-100 text-green-700'
                      : apt.type === 'text'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {apt.type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
