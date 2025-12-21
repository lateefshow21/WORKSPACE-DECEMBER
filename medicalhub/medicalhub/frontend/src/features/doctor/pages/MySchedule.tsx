import { Calendar } from 'lucide-react';

export function MySchedule() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Schedule</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your appointment slots and availability</p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
        <Calendar className="w-12 h-12 text-slate-200 mx-auto mb-3" />
        <p className="text-slate-500 font-medium">Calendar view coming soon</p>
        <p className="text-slate-400 text-sm mt-1">
          Full weekly/monthly calendar with appointment management will appear here.
        </p>
      </div>
    </div>
  );
}
