import { useEffect, useMemo, useState } from "react";
import { CalendarPlus2, UserPlus, Users } from "lucide-react";
import { useToast } from "../../hooks/useToast";
import {
  checkInPatient,
  createAppointment,
  createPatient,
  watchAppointments,
  watchPatients,
} from "../../services/clinicService";
import type { Appointment, Patient } from "../../types";

export default function ReceptionistDashboard() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedPatient, setSelectedPatient] = useState("");

  const [patientForm, setPatientForm] = useState({ name: "", phone: "", cardId: "" });
  const [appointmentForm, setAppointmentForm] = useState({
    date: "",
    time: "",
    notes: "",
  });
  const [savingPatient, setSavingPatient] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [bookingAppointment, setBookingAppointment] = useState(false);
  const { showToast } = useToast();

  useEffect(() => watchPatients(setPatients), []);
  useEffect(() => watchAppointments(setAppointments), []);

  const selectedPatientData = useMemo(
    () => patients.find((entry) => entry.id === selectedPatient),
    [patients, selectedPatient],
  );

  const handleCreatePatient = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      setSavingPatient(true);
      const patientId = await createPatient(patientForm);
      setSelectedPatient(patientId);
      setPatientForm({ name: "", phone: "", cardId: "" });
      showToast("Patient registered.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not register patient.",
        "error",
      );
    } finally {
      setSavingPatient(false);
    }
  };

  const handleCheckIn = async () => {
    if (!selectedPatientData) return;
    try {
      setCheckingIn(true);
      await checkInPatient(selectedPatientData.id, selectedPatientData.name);
      showToast(`${selectedPatientData.name} added to queue.`, "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Check-in failed.", "error");
    } finally {
      setCheckingIn(false);
    }
  };

  const handleAppointment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedPatientData) return;
    try {
      setBookingAppointment(true);
      await createAppointment({
        patientId: selectedPatientData.id,
        patientName: selectedPatientData.name,
        ...appointmentForm,
      });
      setAppointmentForm({ date: "", time: "", notes: "" });
      showToast("Appointment scheduled.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not create appointment.",
        "error",
      );
    } finally {
      setBookingAppointment(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
          <UserPlus className="size-4" />
          Register Patient
        </h2>
        <form onSubmit={handleCreatePatient} className="space-y-3">
          <input
            value={patientForm.name}
            onChange={(event) =>
              setPatientForm((value) => ({ ...value, name: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Full Name"
            required
          />
          <input
            value={patientForm.phone}
            onChange={(event) =>
              setPatientForm((value) => ({ ...value, phone: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Phone Number"
            pattern="[0-9+\-\s()]{7,20}"
            required
          />
          <input
            value={patientForm.cardId}
            onChange={(event) =>
              setPatientForm((value) => ({ ...value, cardId: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Card ID"
            minLength={3}
            required
          />
          <button
            disabled={savingPatient}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {savingPatient ? "Saving..." : "Save Patient"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
          <Users className="size-4" />
          Check-in to Waiting Room
        </h2>
        <select
          value={selectedPatient}
          onChange={(event) => setSelectedPatient(event.target.value)}
          className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Select patient</option>
          {patients.map((patient) => (
            <option key={patient.id} value={patient.id}>
              {patient.name} ({patient.cardId})
            </option>
          ))}
        </select>
        <button
          onClick={handleCheckIn}
          disabled={!selectedPatientData || checkingIn}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {checkingIn ? "Checking in..." : "Check-in Patient"}
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
          <CalendarPlus2 className="size-4" />
          Book Future Appointment
        </h2>
        <form onSubmit={handleAppointment} className="grid gap-3 md:grid-cols-4">
          <input
            type="date"
            value={appointmentForm.date}
            onChange={(event) =>
              setAppointmentForm((value) => ({ ...value, date: event.target.value }))
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="time"
            value={appointmentForm.time}
            onChange={(event) =>
              setAppointmentForm((value) => ({ ...value, time: event.target.value }))
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            required
          />
          <input
            value={appointmentForm.notes}
            onChange={(event) =>
              setAppointmentForm((value) => ({ ...value, notes: event.target.value }))
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm md:col-span-2"
            placeholder="Notes"
          />
          <button
            disabled={!selectedPatientData || bookingAppointment}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 md:col-span-4 md:w-fit"
          >
            {bookingAppointment ? "Scheduling..." : "Schedule Appointment"}
          </button>
        </form>
        <div className="mt-4 space-y-2">
          {appointments.slice(0, 6).map((appointment) => (
            <div
              key={appointment.id}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            >
              {appointment.date} {appointment.time} - {appointment.patientName}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
