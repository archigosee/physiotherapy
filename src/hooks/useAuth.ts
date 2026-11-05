import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth, isDemoMode } from "../firebase/config";
import { ensureUserProfile, getUserRole } from "../firebase/auth";
import { getSessionUser, subscribe } from "../demo/demoStore";
import type { UserRole } from "../types";

export interface SessionUser {
  uid: string;
  email: string | null;
}

export function useAuthState() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole>("receptionist");

  useEffect(() => {
    if (isDemoMode) {
      // Demo: session + role come from the local demo store; updates live (role changes, logout in another tab).
      return subscribe(() => {
        const demoUser = getSessionUser();
        setUser(demoUser ? { uid: demoUser.uid, email: demoUser.email } : null);
        if (demoUser) setRole(demoUser.role);
        setLoading(false);
      });
    }
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await ensureUserProfile(firebaseUser.uid, firebaseUser.email ?? "");
        const userRole = await getUserRole(firebaseUser.uid);
        if (userRole) {
          setRole(userRole);
        }
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return { user, loading, role };
}
