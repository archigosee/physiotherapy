// "pending" = signed up but not approved by an admin yet. It can read nothing.
export type UserRole = "pending" | "receptionist" | "doctor" | "admin";
export type StaffRole = Exclude<UserRole, "pending">;

export interface AppUser {
  uid: string;
  email: string;
  role: UserRole;
  createdAt?: Date;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  cardId: string;
  createdAt?: Date;
}

export type VisitStatus = "waiting" | "in-consultation" | "completed";

export interface Visit {
  id: string;
  patientId: string;
  patientName: string;
  status: VisitStatus;
  timestamp?: Date; // check-in time
  completedAt?: Date; // set when the doctor completes the visit
}

export type AppointmentStatus = "scheduled" | "done";

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  notes: string;
  status: AppointmentStatus;
  createdAt?: Date;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  target: string;
  createdAt?: Date;
}

export interface SeenPatientRecord {
  visitId: string;
  patientId: string;
  patientName: string;
  phone: string;
  cardId: string;
  checkedInAt?: Date;
  seenAt?: Date; // completedAt (falls back to check-in for older visits)
}
