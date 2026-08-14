"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { clearSessionAuth, getStoredRole, getStoredToken, getStoredUser, setSessionAuth } from "@/services/authService";

type AuthUser = {
  user_id: number;
  email: string;
  name?: string;
  role: string;
  reference_id: number | null;
  is_active?: boolean;
  created_at?: string;
};

type AuthContextValue = {
  token: string | null;
  role: "admin" | "farmer" | "buyer" | "logistics" | null;
  user: AuthUser | null;
  setAuth: (token: string, role: AuthContextValue["role"], user?: AuthUser) => void;
  clearAuth: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const AUTH_CHANGED_EVENT = "agriAuthChanged";

function getAuthSnapshot() {
  return JSON.stringify({
    token: getStoredToken(),
    role: getStoredRole(),
    user: getStoredUser(),
  });
}

function getServerAuthSnapshot() {
  return JSON.stringify({
    token: null,
    role: null,
    user: null,
  });
}

function subscribeAuth(callback: () => void) {
  window.addEventListener(AUTH_CHANGED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function emitAuthChanged() {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeAuth, getAuthSnapshot, getServerAuthSnapshot);
  const auth = useMemo(() => JSON.parse(snapshot) as Pick<AuthContextValue, "token" | "role" | "user">, [snapshot]);

  const setAuth = (newToken: string, newRole: AuthContextValue["role"], newUser?: AuthUser) => {
    if (newRole) setSessionAuth(newToken, newRole, newUser);
    emitAuthChanged();
  };

  const clearAuth = () => {
    clearSessionAuth();
    emitAuthChanged();
  };

  return (
    <AuthContext.Provider value={{ ...auth, setAuth, clearAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

