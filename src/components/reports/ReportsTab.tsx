import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  getMonthCount,
  getRangeCount,
  getTodayCount,
  watchCompletedVisits,
  watchPatients,
} from "../../services/clinicService";
import { useToast } from "../../hooks/useToast";
import type { Patient, SeenPatientRecord, Visit } from "../../types";

export default function ReportsTab() {
  const [today, setToday] = useState(0);
  const [month, setMonth] = useState(0);
  const [customCount, setCustomCount] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [completedVisits, setCompletedVisits] = useState<Visit[]>([]);
  const { showToast } = useToast();

  useEffect(() => watchPatients(setPatients), []);
  useEffect(() => watchCompletedVisits(setCompletedVisits), []);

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

  const seenPatients: SeenPatientRecord[] = completedVisits.map((visit) => {
    const patient = patients.find((entry) => entry.id === visit.patientId);
    return {
      visitId: visit.id,
      patientId: visit.patientId,
      patientName: visit.patientName,
      phone: patient?.phone ?? "N/A",
      cardId: patient?.cardId ?? "N/A",
      checkedInAt: visit.timestamp,
      seenAt: visit.completedAt ?? visit.timestamp,
    };
  });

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

      <div className="mt-6">
        <h3 className="mb-3 text-base font-semibold text-slate-700">Patients Seen (Completed Visits)</h3>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">Patient</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2">Card ID</th>
                <th className="px-3 py-2">Checked In</th>
                <th className="px-3 py-2">Completed At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white text-slate-700">
              {seenPatients.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-3 py-3 text-center text-slate-500">
                    No completed visits yet.
                  </td>
                </tr>
              ) : (
                seenPatients.slice(0, 50).map((entry) => (
                  <tr key={entry.visitId}>
                    <td className="px-3 py-2">{entry.patientName}</td>
                    <td className="px-3 py-2">{entry.phone}</td>
                    <td className="px-3 py-2">{entry.cardId}</td>
                    <td className="px-3 py-2">
                      {entry.checkedInAt ? entry.checkedInAt.toLocaleString() : "N/A"}
                    </td>
                    <td className="px-3 py-2">
                      {entry.seenAt ? entry.seenAt.toLocaleString() : "N/A"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
