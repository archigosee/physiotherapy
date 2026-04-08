import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { getMonthCount, getTodayCount } from "../../services/clinicService";

export default function ReportsTab() {
  const [today, setToday] = useState(0);
  const [month, setMonth] = useState(0);

  useEffect(() => {
    const run = async () => {
      const [todayCount, monthCount] = await Promise.all([
        getTodayCount(),
        getMonthCount(),
      ]);
      setToday(todayCount);
      setMonth(monthCount);
    };
    run();
  }, []);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-700">
        <BarChart3 className="size-4" />
        Reports
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Patients Seen Today</p>
          <p className="text-3xl font-semibold text-slate-800">{today}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Patients Seen This Month</p>
          <p className="text-3xl font-semibold text-slate-800">{month}</p>
        </div>
      </div>
    </section>
  );
}
