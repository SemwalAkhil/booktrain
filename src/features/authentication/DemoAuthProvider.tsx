"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { SAMPLE_DEMO_USER_PROFILE, type DemoUser } from "@/types/auth";

const DEMO_SESSION_KEY = "railbook_demo_session_v1";
const AUTH_CHANGE_EVENT = "railbook-demo-auth-change";

interface DemoAuthContextValue {
  user: DemoUser | null;
  loginAsDemoUser: () => DemoUser;
  logout: () => void;
}

const DemoAuthContext = createContext<DemoAuthContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedUser: DemoUser | null = null;

function readSessionSnapshot(): DemoUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    if (!raw) {
      cachedUser = null;
      return null;
    }
    const parsed = JSON.parse(raw) as DemoUser;
    if (parsed && typeof parsed.id === "string" && typeof parsed.name === "string") {
      cachedUser = parsed;
      return cachedUser;
    }
    cachedUser = null;
    return null;
  } catch {
    cachedRaw = null;
    cachedUser = null;
    return null;
  }
}

function getServerSnapshot(): DemoUser | null {
  return null;
}

function subscribeToSession(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(AUTH_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(AUTH_CHANGE_EVENT, handler);
  };
}

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(
    subscribeToSession,
    readSessionSnapshot,
    getServerSnapshot
  );

  const loginAsDemoUser = useCallback((): DemoUser => {
    const session: DemoUser = {
      ...SAMPLE_DEMO_USER_PROFILE,
      loggedInAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(session);
    cachedRaw = serialized;
    cachedUser = session;
    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, serialized);
    } catch {
      // ignore storage quota errors in restricted environments
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
    return session;
  }, []);

  const logout = useCallback(() => {
    cachedRaw = null;
    cachedUser = null;
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }, []);

  return (
    <DemoAuthContext.Provider value={{ user, loginAsDemoUser, logout }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth(): DemoAuthContextValue {
  const ctx = useContext(DemoAuthContext);
  if (!ctx) {
    throw new Error("useDemoAuth must be used inside DemoAuthProvider");
  }
  return ctx;
}
