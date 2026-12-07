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
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    if (isDemoMode) {
      // Demo: session + role come from the local demo store; updates live (role changes, logout in another tab).
      return subscribe(() => {
        const demoUser = getSessionUser();
        setUser(demoUser ? { uid: demoUser.uid, email: demoUser.email } : null);
        setRole(demoUser ? demoUser.role : null);
        setLoading(false);
      });
    }
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setRole(null);
      if (firebaseUser) {
        try {
          await ensureUserProfile(firebaseUser.uid, firebaseUser.email ?? "");
          setRole(await getUserRole(firebaseUser.uid));
        } catch (error) {
          // No profile or no permission: the app shows the "waiting for approval" screen.
          console.error("Could not load user profile", error);
        }
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  return { user, loading, role };
}
