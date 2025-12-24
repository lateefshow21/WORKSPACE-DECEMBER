import { useEffect, useState } from 'react';
import { Pill, CheckCircle, Package, AlertTriangle } from 'lucide-react';
import { StatCard } from '../../components/shared/StatCard';
import { pharmacyApi } from '../../api/endpoints';
import { Link } from 'react-router-dom';

export function PharmacistDashboard() {
  const [queue, setQueue] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    pharmacyApi.getQueue({ status: 'queued', limit: 10 }).then(({ data }) => {
      setQueue((data as { data: { orders: unknown[] } }).data.orders || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pharmacy Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Manage prescriptions and dispensing queue</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Pending Rx" value={queue.length} icon={Pill} iconColor="text-blue-600" iconBg="bg-blue-50" />
        <StatCard title="Dispensed Today" value="—" icon={CheckCircle} iconColor="text-green-600" iconBg="bg-green-50" />
        <StatCard title="Out for Delivery" value="—" icon={Package} iconColor="text-purple-600" iconBg="bg-purple-50" />
        <StatCard title="Stock Alerts" value="—" icon={AlertTriangle} iconColor="text-amber-600" iconBg="bg-amber-50" />
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-800">Prescription Queue</h2>
          <Link to="/pharmacist/queue" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-400 text-sm">Loading queue...</div>
        ) : queue.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">No pending prescriptions.</div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {queue.map((order: unknown) => {
              const o = order as { _id: string; patientId: { firstName: string; lastName: string }; trackingCode: string; totalAmount: number };
              return (
                <li key={o._id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {o.patientId?.firstName} {o.patientId?.lastName}
                    </p>
                    <p className="text-xs text-slate-400">#{o.trackingCode}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-slate-700">
                      ₦{o.totalAmount?.toLocaleString()}
                    </span>
                    <Link
                      to={`/pharmacist/verify?orderId=${o._id}`}
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Process
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
