import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, isDemoMode } from "./config";
import { DEMO_PASSWORD, newId, readDb, setSessionUser, writeDb } from "../demo/demoStore";
import type { UserRole } from "../types";

export async function login(email: string, password: string) {
  if (isDemoMode) {
    const user = readDb().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) throw new Error("Invalid email or password (demo password: demo1234).");
    setSessionUser(user.uid);
    return;
  }
  await signInWithEmailAndPassword(auth, email, password);
}

export async function register(email: string, password: string) {
  if (isDemoMode) {
    const clean = email.trim().toLowerCase();
    if (readDb().users.some((u) => u.email === clean)) throw new Error("An account with this email already exists.");
    if (password.length < 6) throw new Error("Password must be at least 6 characters.");
    const uid = newId("user");
    writeDb((d) => {
      d.users.push({ uid, email: clean, password, role: "pending", createdAt: new Date().toISOString() });
    });
    setSessionUser(uid);
    return;
  }
  await createUserWithEmailAndPassword(auth, email, password);
}

export async function logout() {
  if (isDemoMode) {
    setSessionUser(null);
    return;
  }
  return signOut(auth);
}

export async function ensureUserProfile(uid: string, email: string) {
  if (isDemoMode) return; // demo users are created with a role
  const ref = doc(db, "users", uid);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    // New sign-ups get no access until an admin picks their role (see firestore.rules).
    await setDoc(ref, {
      uid,
      email,
      role: "pending",
      createdAt: serverTimestamp(),
    });
  }
}

export async function getUserRole(uid: string): Promise<UserRole | null> {
  if (isDemoMode) return readDb().users.find((u) => u.uid === uid)?.role ?? null;
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) return null;
  const role = snapshot.data().role;
  return role === "doctor" || role === "receptionist" || role === "admin" || role === "pending"
    ? role
    : null;
}

export { DEMO_PASSWORD };
