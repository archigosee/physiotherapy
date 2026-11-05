// Demo implementation of the clinic service API (same exports as firebaseClinicService).
import type { ActivityLog, Appointment, AppUser, Patient, UserRole, Visit, VisitStatus } from "../types";
import { getSessionUser, newId, readDb, subscribe, writeDb } from "../demo/demoStore";
import { normalizePatientInput, validateAppointment } from "./firebaseClinicService";

const toDate = (iso?: string) => (iso ? new Date(iso) : undefined);
const byAsc = <T,>(key: (x: T) => string) => (a: T, b: T) => key(a).localeCompare(key(b));

function log(action: string, target: string) {
  const actor = getSessionUser();
  if (!actor) return;
  writeDb((db) => {
    db.activityLogs.push({
      id: newId("log"),
      actorUid: actor.uid,
      actorEmail: actor.email,
      action,
      target,
      createdAt: new Date().toISOString(),
    });
  });
}

const toVisit = (v: ReturnType<typeof readDb>["visits"][number]): Visit => ({
  ...v,
  timestamp: toDate(v.timestamp),
  completedAt: v.completedAt ? toDate(v.completedAt) : undefined,
});

export function watchPatients(callback: (patients: Patient[]) => void) {
  return subscribe(() =>
    callback(
      [...readDb().patients]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((p) => ({ ...p, createdAt: toDate(p.createdAt) })),
    ),
  );
}

export function watchUsers(callback: (users: AppUser[]) => void) {
  return subscribe(() =>
    callback(
      [...readDb().users]
        .sort(byAsc((u) => u.email))
        .map(({ uid, email, role, createdAt }) => ({ uid, email, role, createdAt: toDate(createdAt) })),
    ),
  );
}

export function watchRecentActivity(callback: (logs: ActivityLog[]) => void) {
  return subscribe(() =>
    callback(
      [...readDb().activityLogs]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 20)
        .map((l) => ({ ...l, createdAt: toDate(l.createdAt) })),
    ),
  );
}

export function watchWaitingRoom(callback: (visits: Visit[]) => void) {
  return subscribe(() =>
    callback(
      readDb()
        .visits.filter((v) => v.status === "waiting" || v.status === "in-consultation")
        .sort(byAsc((v) => v.timestamp))
        .map(toVisit),
    ),
  );
}

export function watchCompletedVisits(callback: (visits: Visit[]) => void) {
  return subscribe(() =>
    callback(
      readDb()
        .visits.filter((v) => v.status === "completed")
        .sort((a, b) => (b.completedAt ?? b.timestamp).localeCompare(a.completedAt ?? a.timestamp))
        .map(toVisit),
    ),
  );
}

export function watchAppointments(callback: (appointments: Appointment[]) => void) {
  return subscribe(() =>
    callback(
      [...readDb().appointments]
        .sort(byAsc((a) => `${a.date} ${a.time}`))
        .map((a) => ({ ...a, createdAt: toDate(a.createdAt) })),
    ),
  );
}

export async function createPatient(input: Omit<Patient, "id" | "createdAt">) {
  const sanitized = normalizePatientInput(input);
  if (readDb().patients.some((p) => p.cardId === sanitized.cardId)) {
    throw new Error("A patient with this Card ID already exists.");
  }
  const id = newId("patient");
  writeDb((db) => {
    db.patients.push({ id, ...sanitized, createdAt: new Date().toISOString() });
  });
  log("patient.create", sanitized.cardId);
  return id;
}

export async function checkInPatient(patientId: string, patientName: string) {
  writeDb((db) => {
    db.visits.push({ id: newId("visit"), patientId, patientName, status: "waiting", timestamp: new Date().toISOString() });
  });
  log("visit.checkin", patientName);
}

export async function updateVisitStatus(visitId: string, status: VisitStatus) {
  writeDb((db) => {
    const visit = db.visits.find((v) => v.id === visitId);
    if (!visit) throw new Error("Visit not found.");
    visit.status = status;
    if (status === "completed") visit.completedAt = new Date().toISOString();
  });
  log("visit.status", `${visitId}:${status}`);
}

export async function createAppointment(input: {
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  notes: string;
}) {
  validateAppointment(input);
  writeDb((db) => {
    db.appointments.push({
      id: newId("appt"),
      ...input,
      notes: input.notes.trim(),
      status: "scheduled",
      createdAt: new Date().toISOString(),
    });
  });
  log("appointment.create", `${input.patientName}:${input.date} ${input.time}`);
}

export async function updateUserRole(uid: string, role: UserRole) {
  writeDb((db) => {
    const user = db.users.find((u) => u.uid === uid);
    if (!user) throw new Error("User not found.");
    user.role = role;
  });
  log("user.role.update", `${uid}:${role}`);
}

function completedBetween(start: Date, end: Date) {
  return readDb().visits.filter((v) => {
    const t = new Date(v.timestamp).getTime();
    return v.status === "completed" && t >= start.getTime() && t < end.getTime();
  }).length;
}

export async function getTodayCount() {
  const now = new Date();
  return completedBetween(
    new Date(now.getFullYear(), now.getMonth(), now.getDate()),
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
  );
}

export async function getMonthCount() {
  const now = new Date();
  return completedBetween(new Date(now.getFullYear(), now.getMonth(), 1), new Date(now.getFullYear(), now.getMonth() + 1, 1));
}

export async function getRangeCount(from: string, to: string) {
  const start = new Date(`${from}T00:00:00`);
  const endExclusive = new Date(`${to}T00:00:00`);
  endExclusive.setDate(endExclusive.getDate() + 1);
  return completedBetween(start, endExclusive);
}
