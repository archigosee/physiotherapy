import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getCountFromServer,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../firebase/config";
import type {
  ActivityLog,
  Appointment,
  AppUser,
  Patient,
  UserRole,
  Visit,
  VisitStatus,
} from "../types";

const patientsRefFn = () => collection(db, "patients");
const visitsRefFn = () => collection(db, "visits");
const appointmentsRefFn = () => collection(db, "appointments");
const usersRefFn = () => collection(db, "users");
const logsRefFn = () => collection(db, "activityLogs");

const fromFirestoreDate = (value?: Timestamp) =>
  value ? value.toDate() : undefined;

async function writeAuditLog(action: string, target: string) {
  const actor = auth.currentUser;
  if (!actor) return;
  await addDoc(logsRefFn(), {
    actorUid: actor.uid,
    actorEmail: actor.email ?? "unknown",
    action,
    target,
    createdAt: serverTimestamp(),
  });
}

export function normalizePatientInput(input: Omit<Patient, "id" | "createdAt">) {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const cardId = input.cardId.trim().toUpperCase();

  if (name.length < 3) throw new Error("Patient name must be at least 3 characters.");
  if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) throw new Error("Phone number format is invalid.");
  if (cardId.length < 3) throw new Error("Card ID must be at least 3 characters.");

  return { name, phone, cardId };
}

export function validateAppointment(input: { date: string; time: string }) {
  if (!input.date || !input.time) throw new Error("Date and time are required.");
  const startsAt = new Date(`${input.date}T${input.time}:00`);
  if (Number.isNaN(startsAt.getTime())) throw new Error("Invalid appointment date/time.");
}

export function watchPatients(callback: (patients: Patient[]) => void) {
  const q = query(patientsRefFn(), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const patients = snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        name: data.name,
        phone: data.phone,
        cardId: data.cardId,
        createdAt: fromFirestoreDate(data.createdAt),
      } as Patient;
    });
    callback(patients);
  });
}

export function watchUsers(callback: (users: AppUser[]) => void) {
  const q = query(usersRefFn(), orderBy("email", "asc"));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        uid: data.uid,
        email: data.email,
        role: data.role,
        createdAt: fromFirestoreDate(data.createdAt),
      } as AppUser;
    });
    callback(users);
  });
}

export function watchRecentActivity(callback: (logs: ActivityLog[]) => void) {
  const q = query(logsRefFn(), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const logs = snapshot.docs.slice(0, 20).map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        actorUid: data.actorUid,
        actorEmail: data.actorEmail,
        action: data.action,
        target: data.target,
        createdAt: fromFirestoreDate(data.createdAt),
      } as ActivityLog;
    });
    callback(logs);
  });
}

export function watchWaitingRoom(callback: (visits: Visit[]) => void) {
  const q = query(
    visitsRefFn(),
    where("status", "in", ["waiting", "in-consultation"]),
    orderBy("timestamp", "asc"),
  );
  return onSnapshot(q, (snapshot) => {
    const visits = snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        patientId: data.patientId,
        patientName: data.patientName,
        status: data.status,
        timestamp: fromFirestoreDate(data.timestamp),
        completedAt: fromFirestoreDate(data.completedAt),
      } as Visit;
    });
    callback(visits);
  });
}

export function watchCompletedVisits(callback: (visits: Visit[]) => void) {
  const q = query(
    visitsRefFn(),
    where("status", "==", "completed"),
    orderBy("timestamp", "desc"),
  );
  return onSnapshot(q, (snapshot) => {
    const visits = snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        patientId: data.patientId,
        patientName: data.patientName,
        status: data.status,
        timestamp: fromFirestoreDate(data.timestamp),
        completedAt: fromFirestoreDate(data.completedAt),
      } as Visit;
    });
    callback(visits);
  });
}

export function watchAppointments(callback: (appointments: Appointment[]) => void) {
  const q = query(appointmentsRefFn(), orderBy("date", "asc"), orderBy("time", "asc"));
  return onSnapshot(q, (snapshot) => {
    const appointments = snapshot.docs.map((entry) => {
      const data = entry.data();
      return {
        id: entry.id,
        patientId: data.patientId,
        patientName: data.patientName,
        date: data.date,
        time: data.time,
        notes: data.notes ?? "",
        status: data.status,
        createdAt: fromFirestoreDate(data.createdAt),
      } as Appointment;
    });
    callback(appointments);
  });
}

export async function createPatient(input: Omit<Patient, "id" | "createdAt">) {
  const sanitized = normalizePatientInput(input);
  const existing = await getDocs(query(patientsRefFn(), where("cardId", "==", sanitized.cardId)));
  if (!existing.empty) throw new Error("A patient with this Card ID already exists.");

  const created = await addDoc(patientsRefFn(), {
    ...sanitized,
    createdAt: Timestamp.now(),
  });
  await writeAuditLog("patient.create", sanitized.cardId);
  return created.id;
}

export async function checkInPatient(patientId: string, patientName: string) {
  await addDoc(visitsRefFn(), {
    patientId,
    patientName,
    status: "waiting",
    timestamp: Timestamp.now(),
  });
  await writeAuditLog("visit.checkin", patientName);
}

export async function updateVisitStatus(visitId: string, status: VisitStatus) {
  await updateDoc(
    doc(db, "visits", visitId),
    status === "completed" ? { status, completedAt: Timestamp.now() } : { status },
  );
  await writeAuditLog("visit.status", `${visitId}:${status}`);
}

export async function createAppointment(input: {
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  notes: string;
}) {
  validateAppointment(input);
  await addDoc(appointmentsRefFn(), {
    ...input,
    notes: input.notes.trim(),
    status: "scheduled",
    createdAt: Timestamp.now(),
  });
  await writeAuditLog("appointment.create", `${input.patientName}:${input.date} ${input.time}`);
}

export async function updateUserRole(uid: string, role: UserRole) {
  await updateDoc(doc(db, "users", uid), { role });
  await writeAuditLog("user.role.update", `${uid}:${role}`);
}

async function getCompletedCountBetween(start: Date, end: Date) {
  const q = query(
    visitsRefFn(),
    where("status", "==", "completed"),
    where("timestamp", ">=", Timestamp.fromDate(start)),
    where("timestamp", "<", Timestamp.fromDate(end)),
  );
  const snapshot = await getCountFromServer(q);
  return snapshot.data().count;
}

export async function getTodayCount() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return getCompletedCountBetween(start, end);
}

export async function getMonthCount() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return getCompletedCountBetween(start, end);
}

export async function getRangeCount(from: string, to: string) {
  const start = new Date(`${from}T00:00:00`);
  const endExclusive = new Date(`${to}T00:00:00`);
  endExclusive.setDate(endExclusive.getDate() + 1);
  return getCompletedCountBetween(start, endExclusive);
}
