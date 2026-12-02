import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import {
  AuthError,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCredential,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from "firebase/auth";

import { auth } from "../services/firebase";
import { callApi } from "../services/api";

interface Session {
  user: User | null;
  isAnonymous: boolean;
  email: string | null;
}

interface AuthContextData extends Session {
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({
  user: null,
  isAnonymous: true,
  email: null,
  signInWithGoogle: async () => {},
  signOut: async () => {},
});

// User is mutated in place by linkWithPopup, so copy the fields we render
// into a new object to trigger a re-render.
function toSession(user: User | null): Session {
  return {
    user,
    isAnonymous: user?.isAnonymous ?? true,
    email: user?.email ?? null,
  };
}

const IGNORED_POPUP_ERRORS = [
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
];

// Every visitor gets an anonymous Firebase account on first visit, so they
// keep the same uid (and their groups) on this browser without signing up.
// Signing in with Google keeps the groups across browsers and devices.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(toSession(null));

  useEffect(() => {
    return onAuthStateChanged(auth, (current) => {
      if (current) {
        setSession(toSession(current));
        return;
      }
      signInAnonymously(auth).catch((e) =>
        console.error("Anonymous sign-in failed: ", e)
      );
    });
  }, []);

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    const current = auth.currentUser;

    try {
      if (!current?.isAnonymous) {
        await signInWithPopup(auth, provider);
        return;
      }

      try {
        // Same uid, now attached to the Google account: nothing to migrate
        await linkWithPopup(current, provider);
        setSession(toSession(current));
      } catch (e) {
        if ((e as AuthError).code !== "auth/credential-already-in-use") throw e;

        // This Google account already has its own uid (used on another
        // device). Sign into it and move this browser's groups over.
        const credential = GoogleAuthProvider.credentialFromError(e as AuthError);
        if (!credential) throw e;
        const anonymousToken = await current.getIdToken();
        await signInWithCredential(auth, credential);
        await callApi("/api/account/merge", "POST", { anonymousToken });
      }
    } catch (e) {
      if (IGNORED_POPUP_ERRORS.includes((e as AuthError).code)) return;
      console.error("Google sign-in failed: ", e);
      alert("Não foi possível entrar com o Google. Tente novamente.");
    }
  }

  async function signOut() {
    // onAuthStateChanged then signs in a fresh anonymous user
    await firebaseSignOut(auth);
  }

  return (
    <AuthContext.Provider value={{ ...session, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
