import { useEffect, useState } from 'react';
import { Pill } from 'lucide-react';
import { prescriptionApi } from '../../../api/endpoints';

export function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    prescriptionApi.list().then(({ data }) => {
      setPrescriptions((data as { data: { prescriptions: unknown[] } }).data.prescriptions || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Prescriptions</h1>
        <p className="text-sm text-slate-500 mt-0.5">Prescriptions issued by your doctors</p>
      </div>

      {loading ? (
        <div className="p-10 text-center text-slate-400 text-sm">Loading prescriptions...</div>
      ) : prescriptions.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <Pill className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">No prescriptions yet</p>
          <p className="text-slate-400 text-sm mt-1">
            Prescriptions issued after your consultations will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          {prescriptions.map((rx: unknown) => {
            const p = rx as {
              _id: string;
              issuedAt: string;
              status: string;
              items: Array<{ medicationName: string; dosage: string; quantity: number }>;
            };
            return (
              <div key={p._id} className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-800">
                    Rx #{p._id.slice(-6).toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(p.issuedAt).toLocaleDateString()}
                  </span>
                </div>
                <ul className="space-y-1">
                  {p.items.map((item, idx) => (
                    <li key={idx} className="text-sm text-slate-600">
                      <span className="font-medium">{item.medicationName}</span> —{' '}
                      {item.dosage} × {item.quantity}
                    </li>
                  ))}
                </ul>
                <div className="mt-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    p.status === 'dispensed'
                      ? 'bg-green-100 text-green-700'
                      : p.status === 'sent'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {p.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
