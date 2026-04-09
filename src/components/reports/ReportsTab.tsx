import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { getMonthCount, getRangeCount, getTodayCount } from "../../services/clinicService";
import { useToast } from "../../hooks/useToast";

export default function ReportsTab() {
  const [today, setToday] = useState(0);
  const [month, setMonth] = useState(0);
  const [customCount, setCustomCount] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const runBaseReport = async () => {
    try {
      setLoading(true);
      const [todayCount, monthCount] = await Promise.all([
        getTodayCount(),
        getMonthCount(),
      ]);
      setToday(todayCount);
      setMonth(monthCount);
    } catch {
      showToast("Could not load reports.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runBaseReport();
  }, []);

  const handleCustomRange = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!fromDate || !toDate) return;
    if (fromDate > toDate) {
      showToast("From date cannot be after to date.", "error");
      return;
    }
    try {
      setLoading(true);
      const count = await getRangeCount(fromDate, toDate);
      setCustomCount(count);
      showToast("Custom report loaded.", "success");
    } catch {
      showToast("Could not load custom report.", "error");
    } finally {
      setLoading(false);
    }
  };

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
      <form onSubmit={handleCustomRange} className="mt-4 grid gap-3 md:grid-cols-4">
        <input
          type="date"
          value={fromDate}
          onChange={(event) => setFromDate(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          required
        />
        <input
          type="date"
          value={toDate}
          onChange={(event) => setToDate(event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          required
        />
        <button
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Run Date Range"}
        </button>
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
          Custom Range Count: <span className="font-semibold">{customCount}</span>
        </div>
      </form>
    </section>
  );
}
