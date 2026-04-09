import { useEffect, useState } from "react";
import { ClipboardCheck, PlayCircle, UserRoundCheck } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import {
  createAppointment,
  updateVisitStatus,
  watchWaitingRoom,
} from "../../services/clinicService";
import type { Visit } from "../../types";

export default function DoctorDashboard() {
  const [queue, setQueue] = useState<Visit[]>([]);
  const [followUp, setFollowUp] = useState({ date: "", time: "", notes: "" });
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [updatingVisitId, setUpdatingVisitId] = useState<string | null>(null);
  const [savingFollowUp, setSavingFollowUp] = useState(false);
  const { showToast } = useToast();

  useEffect(() => watchWaitingRoom(setQueue), []);

  const handleFollowUp = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedVisit) return;
    try {
      setSavingFollowUp(true);
      await createAppointment({
        patientId: selectedVisit.patientId,
        patientName: selectedVisit.patientName,
        ...followUp,
      });
      setFollowUp({ date: "", time: "", notes: "" });
      showToast("Follow-up appointment created.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not create follow-up.",
        "error",
      );
    } finally {
      setSavingFollowUp(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
          <UserRoundCheck className="size-4" />
          Waiting Room Queue
        </h2>
        <div className="space-y-3">
          {queue.length === 0 ? (
            <p className="text-sm text-slate-500">No patients in queue.</p>
          ) : (
            queue.map((visit) => (
              <div
                key={visit.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-slate-800">{visit.patientName}</p>
                    <p className="text-xs text-slate-500">Status: {visit.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={async () => {
                        try {
                          setUpdatingVisitId(visit.id);
                          await updateVisitStatus(visit.id, "in-consultation");
                          showToast("Consultation started.", "info");
                        } catch (error) {
                          showToast(
                            error instanceof Error ? error.message : "Could not update visit.",
                            "error",
                          );
                        } finally {
                          setUpdatingVisitId(null);
                        }
                      }}
                      disabled={updatingVisitId === visit.id}
                      className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600 disabled:opacity-60"
                    >
                      <PlayCircle className="size-4" />
                      {updatingVisitId === visit.id ? "Working..." : "Start Consultation"}
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          setUpdatingVisitId(visit.id);
                          await updateVisitStatus(visit.id, "completed");
                          setSelectedVisit(visit);
                          showToast("Visit completed.", "success");
                        } catch (error) {
                          showToast(
                            error instanceof Error ? error.message : "Could not complete visit.",
                            "error",
                          );
                        } finally {
                          setUpdatingVisitId(null);
                        }
                      }}
                      disabled={updatingVisitId === visit.id}
                      className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <ClipboardCheck className="size-4" />
                      {updatingVisitId === visit.id ? "Working..." : "Complete"}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-slate-700">Book Follow-up</h2>
        <p className="mb-3 text-sm text-slate-500">
          Selected patient: {selectedVisit?.patientName ?? "None"}
        </p>
        <form onSubmit={handleFollowUp} className="grid gap-3 md:grid-cols-4">
          <input
            type="date"
            value={followUp.date}
            onChange={(event) => setFollowUp((value) => ({ ...value, date: event.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="time"
            value={followUp.time}
            onChange={(event) => setFollowUp((value) => ({ ...value, time: event.target.value }))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            value={followUp.notes}
            onChange={(event) =>
              setFollowUp((value) => ({ ...value, notes: event.target.value }))
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
            placeholder="Follow-up notes"
          />
          <button
            disabled={!selectedVisit || savingFollowUp}
            className="w-fit rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 md:col-span-4"
          >
            {savingFollowUp ? "Saving..." : "Save Follow-up"}
          </button>
        </form>
      </section>
    </div>
  );
}
