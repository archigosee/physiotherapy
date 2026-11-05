// Picks the Firestore implementation, or the localStorage demo one when Firebase keys are not set.
import { isDemoMode } from "../firebase/config";
import * as demo from "./demoClinicService";
import * as firebase from "./firebaseClinicService";

const impl = isDemoMode ? demo : firebase;

export const watchPatients = impl.watchPatients;
export const watchUsers = impl.watchUsers;
export const watchRecentActivity = impl.watchRecentActivity;
export const watchWaitingRoom = impl.watchWaitingRoom;
export const watchCompletedVisits = impl.watchCompletedVisits;
export const watchAppointments = impl.watchAppointments;
export const createPatient = impl.createPatient;
export const checkInPatient = impl.checkInPatient;
export const updateVisitStatus = impl.updateVisitStatus;
export const createAppointment = impl.createAppointment;
export const updateUserRole = impl.updateUserRole;
export const getTodayCount = impl.getTodayCount;
export const getMonthCount = impl.getMonthCount;
export const getRangeCount = impl.getRangeCount;
