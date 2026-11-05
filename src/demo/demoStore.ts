// Demo-mode data store: fake clinic data in localStorage, with change listeners so screens update
// in real time (also across browser tabs via the "storage" event). No real patient data.
import type { UserRole, VisitStatus, AppointmentStatus } from "../types";

export interface DemoUserRow {
  uid: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
}
export interface DemoPatientRow {
  id: string;
  name: string;
  phone: string;
  cardId: string;
  createdAt: string;
}
export interface DemoVisitRow {
  id: string;
  patientId: string;
  patientName: string;
  status: VisitStatus;
  timestamp: string;
  completedAt?: string;
}
export interface DemoAppointmentRow {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}
export interface DemoLogRow {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  target: string;
  createdAt: string;
}
export interface DemoDb {
  users: DemoUserRow[];
  patients: DemoPatientRow[];
  visits: DemoVisitRow[];
  appointments: DemoAppointmentRow[];
  activityLogs: DemoLogRow[];
}

const DB_KEY = "clinic-demo-db-v1";
const SESSION_KEY = "clinic-demo-session";
export const DEMO_PASSWORD = "demo1234";
export const DEMO_ACCOUNTS: { email: string; role: UserRole }[] = [
  { email: "reception@demo.clinic", role: "receptionist" },
  { email: "doctor@demo.clinic", role: "doctor" },
  { email: "admin@demo.clinic", role: "admin" },
];

const minutesAgo = (m: number) => new Date(Date.now() - m * 60000).toISOString();
const daysAgoAt = (d: number, hour: number) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(hour, 15, 0, 0);
  return t.toISOString();
};
const dayFromNow = (d: number) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function createSeed(): DemoDb {
  const users: DemoUserRow[] = DEMO_ACCOUNTS.map((a, i) => ({
    uid: `demo-${a.role}`,
    email: a.email,
    password: DEMO_PASSWORD,
    role: a.role,
    createdAt: daysAgoAt(60 - i, 9),
  }));
  const names: [string, string][] = [
    ["Abebe Kebede", "+251 911 234 501"],
    ["Meron Tadesse", "+251 912 345 602"],
    ["Dawit Alemu", "+251 913 456 703"],
    ["Selam Girma", "+251 914 567 804"],
    ["Yonas Haile", "+251 915 678 905"],
    ["Hirut Bekele", "+251 916 789 006"],
    ["Samuel Tesfaye", "+251 917 890 107"],
    ["Liya Mengistu", "+251 918 901 208"],
  ];
  const patients: DemoPatientRow[] = names.map(([name, phone], i) => ({
    id: `demo-patient-${i + 1}`,
    name,
    phone,
    cardId: `PT-${1001 + i}`,
    createdAt: daysAgoAt(30 - i * 3, 10),
  }));
  const visits: DemoVisitRow[] = []
  // Completed visits over the last ~4 weeks (3 of them today).
  const completedPlan = [0, 0, 0, 1, 2, 3, 5, 6, 8, 10, 13, 15, 18, 21, 24, 27];
  completedPlan.forEach((d, i) => {
    const p = patients[i % patients.length];
    const timestamp = d === 0 ? minutesAgo(180 - i * 40) : daysAgoAt(d, 9 + (i % 7));
    visits.push({
      id: `demo-visit-c${i + 1}`,
      patientId: p.id,
      patientName: p.name,
      status: "completed",
      timestamp,
      // consultation took 20-40 min after check-in
      completedAt: new Date(new Date(timestamp).getTime() + (20 + (i % 3) * 10) * 60000).toISOString(),
    });
  });
  // Today's live queue.
  (
    [
      [3, "in-consultation", 25],
      [5, "waiting", 15],
      [6, "waiting", 6],
    ] as [number, VisitStatus, number][]
  ).forEach(([pi, status, ago], i) => {
    const p = patients[pi];
    visits.push({ id: `demo-visit-q${i + 1}`, patientId: p.id, patientName: p.name, status, timestamp: minutesAgo(ago) });
  });
  const appointments: DemoAppointmentRow[] = (
    [
      [0, 1, "10:00", "Knee rehab, session 4"],
      [1, 1, "14:30", "Lower back pain follow-up"],
      [2, 2, "09:00", "Shoulder mobility assessment"],
      [4, 4, "11:00", "Post-surgery check (ankle)"],
    ] as [number, number, string, string][]
  ).map(([pi, d, time, notes], i) => ({
    id: `demo-appt-${i + 1}`,
    patientId: patients[pi].id,
    patientName: patients[pi].name,
    date: dayFromNow(d),
    time,
    notes,
    status: "scheduled",
    createdAt: daysAgoAt(2, 11),
  }));
  const activityLogs: DemoLogRow[] = [
    ["demo-receptionist", "reception@demo.clinic", "visit.checkin", patients[6].name, 6],
    ["demo-receptionist", "reception@demo.clinic", "visit.checkin", patients[5].name, 15],
    ["demo-doctor", "doctor@demo.clinic", "visit.status", "demo-visit-q1:in-consultation", 20],
    ["demo-receptionist", "reception@demo.clinic", "appointment.create", `${patients[2].name}:${dayFromNow(2)} 09:00`, 90],
    ["demo-admin", "admin@demo.clinic", "user.role.update", "demo-doctor:doctor", 600],
  ].map(([actorUid, actorEmail, action, target, ago], i) => ({
    id: `demo-log-${i + 1}`,
    actorUid: actorUid as string,
    actorEmail: actorEmail as string,
    action: action as string,
    target: target as string,
    createdAt: minutesAgo(ago as number),
  }));
  return { users, patients, visits, appointments, activityLogs };
}

const listeners = new Set<() => void>();
let cache: DemoDb | null = null;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function safeSet(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* storage unavailable: keep in memory only */
  }
}

export function readDb(): DemoDb {
  if (cache) return cache;
  const raw = safeGet(DB_KEY);
  if (raw) {
    try {
      cache = JSON.parse(raw) as DemoDb;
      return cache;
    } catch {
      /* fall through to reseed */
    }
  }
  cache = createSeed();
  safeSet(DB_KEY, JSON.stringify(cache));
  return cache;
}

function notify() {
  listeners.forEach((fn) => fn());
}

export function writeDb(mutate: (db: DemoDb) => void) {
  const db = readDb();
  mutate(db);
  safeSet(DB_KEY, JSON.stringify(db));
  notify();
}

export function resetDemoData() {
  cache = createSeed();
  safeSet(DB_KEY, JSON.stringify(cache));
  notify();
}

/** Calls fn now and on every change (this tab or another). Returns unsubscribe. */
export function subscribe(fn: () => void) {
  listeners.add(fn);
  fn();
  return () => {
    listeners.delete(fn);
  };
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === DB_KEY) {
      cache = null;
      notify();
    }
    if (event.key === SESSION_KEY) notify();
  });
}

// --- demo session ---
export function getSessionUser(): DemoUserRow | null {
  const uid = safeGet(SESSION_KEY);
  if (!uid) return null;
  return readDb().users.find((u) => u.uid === uid) ?? null;
}
export function setSessionUser(uid: string | null) {
  safeSet(SESSION_KEY, uid);
  notify();
}
