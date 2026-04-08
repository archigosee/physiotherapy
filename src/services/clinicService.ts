import {
  Timestamp,
  addDoc,
  collection,
  doc,
  getCountFromServer,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/config";
import type { Appointment, Patient, Visit, VisitStatus } from "../types";

const patientsRef = collection(db, "patients");
const visitsRef = collection(db, "visits");
const appointmentsRef = collection(db, "appointments");

const fromFirestoreDate = (value?: Timestamp) =>
  value ? value.toDate() : undefined;

export function watchPatients(callback: (patients: Patient[]) => void) {
  const q = query(patientsRef, orderBy("createdAt", "desc"));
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

export function watchWaitingRoom(callback: (visits: Visit[]) => void) {
  const q = query(
    visitsRef,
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
      } as Visit;
    });
    callback(visits);
  });
}

export function watchAppointments(callback: (appointments: Appointment[]) => void) {
  const q = query(appointmentsRef, orderBy("date", "asc"), orderBy("time", "asc"));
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
  const created = await addDoc(patientsRef, {
    ...input,
    createdAt: Timestamp.now(),
  });
  return created.id;
}

export async function checkInPatient(patientId: string, patientName: string) {
  await addDoc(visitsRef, {
    patientId,
    patientName,
    status: "waiting",
    timestamp: Timestamp.now(),
  });
}

export async function updateVisitStatus(visitId: string, status: VisitStatus) {
  await updateDoc(doc(db, "visits", visitId), { status });
}

export async function createAppointment(input: {
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  notes: string;
}) {
  await addDoc(appointmentsRef, {
    ...input,
    status: "scheduled",
    createdAt: Timestamp.now(),
  });
}

export async function getTodayCount() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const q = query(
    visitsRef,
    where("status", "==", "completed"),
    where("timestamp", ">=", Timestamp.fromDate(start)),
    where("timestamp", "<", Timestamp.fromDate(end)),
  );
  const snapshot = await getCountFromServer(q);
  return snapshot.data().count;
}

export async function getMonthCount() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const q = query(
    visitsRef,
    where("status", "==", "completed"),
    where("timestamp", ">=", Timestamp.fromDate(start)),
    where("timestamp", "<", Timestamp.fromDate(end)),
  );
  const snapshot = await getCountFromServer(q);
  return snapshot.data().count;
}
