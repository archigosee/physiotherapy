import { onAuthStateChanged, type User } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "../firebase/config";
import { ensureUserProfile, getUserRole } from "../firebase/auth";
import type { UserRole } from "../types";

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole>("receptionist");

  useEffect(() => {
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
