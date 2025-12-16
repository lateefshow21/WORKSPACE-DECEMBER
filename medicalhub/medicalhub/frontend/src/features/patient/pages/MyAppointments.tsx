import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Plus, Filter } from 'lucide-react';
import { appointmentApi } from '../../../api/endpoints';

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-600',
  completed: 'bg-slate-100 text-slate-600',
  noShow: 'bg-orange-100 text-orange-600',
};

export function MyAppointments() {
  const [appointments, setAppointments] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = statusFilter ? { status: statusFilter } : {};
        const { data } = await appointmentApi.list(params);
        setAppointments((data as { data: { appointments: unknown[] } }).data.appointments);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [statusFilter]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentApi.cancel(id, 'Patient cancelled');
      setAppointments((prev) => prev.filter((a: unknown) => (a as { _id: string })._id !== id));
    } catch (err) {
      alert('Failed to cancel appointment.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage your upcoming and past appointments</p>
        </div>
        <Link
          to="/patient/appointments/book"
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Book New
        </Link>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-slate-400" />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Appointments list */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-400 text-sm">Loading appointments...</div>
        ) : appointments.length === 0 ? (
          <div className="p-10 text-center">
            <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No appointments found</p>
            <Link
              to="/patient/appointments/book"
              className="mt-2 inline-block text-sm text-blue-600 hover:underline"
            >
              Book your first appointment
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-slate-500 text-xs uppercase tracking-wider">
                <th className="text-left px-5 py-3 font-medium">Doctor</th>
                <th className="text-left px-5 py-3 font-medium">Date & Time</th>
                <th className="text-left px-5 py-3 font-medium">Type</th>
                <th className="text-left px-5 py-3 font-medium">Reason</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((apt: unknown) => {
                const a = apt as {
                  _id: string;
                  doctorId: { firstName: string; lastName: string };
                  scheduledAt: string;
                  type: string;
                  reason: string;
                  status: string;
                };
                return (
                  <tr key={a._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      Dr. {a.doctorId?.firstName} {a.doctorId?.lastName}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {new Date(a.scheduledAt).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-4 capitalize text-slate-600">{a.type}</td>
                    <td className="px-5 py-4 text-slate-600 max-w-xs truncate">{a.reason}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          STATUS_STYLES[a.status] || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {['pending', 'confirmed'].includes(a.status) && (
                        <button
                          onClick={() => handleCancel(a._id)}
                          className="text-xs text-red-500 hover:text-red-700 font-medium"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
