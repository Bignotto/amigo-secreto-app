import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, signInAnonymously, User } from "firebase/auth";

import { auth } from "../services/firebase";

interface AuthContextData {
  user: User | null;
}

const AuthContext = createContext<AuthContextData>({ user: null });

// Every visitor gets an anonymous Firebase account on first visit, so they
// keep the same uid (and their groups) on this browser without signing up.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    return onAuthStateChanged(auth, (current) => {
      if (current) {
        setUser(current);
        return;
      }
      signInAnonymously(auth).catch((e) =>
        console.error("Anonymous sign-in failed: ", e)
      );
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
