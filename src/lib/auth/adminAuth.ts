import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AdminSession {
  user: AdminUser;
  lastActivity: number; // timestamp in ms
  expiresAt: number; // timestamp in ms
}

const SESSION_KEY = "cms_admin_session";
const COOKIE_NAME = "cms_admin_session";
const TIMEOUT_MINUTES = 20;
const TIMEOUT_MS = TIMEOUT_MINUTES * 60 * 1000;

export const DEFAULT_ADMIN: AdminUser = {
  id: "admin-1",
  email: "admin@sumadijasajam.rs",
  name: "Glavni Administrator",
  role: "Administrator",
};

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return decodeURIComponent(parts.pop()!.split(";").shift() || "");
  return null;
}

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

/**
 * Gets current valid admin session from storage or cookie
 */
export function getAdminSession(): AdminSession | null {
  if (typeof window === "undefined") return null;

  try {
    let raw = localStorage.getItem(SESSION_KEY);
    if (!raw) {
      raw = getCookie(COOKIE_NAME);
    }
    if (!raw) return null;

    const session: AdminSession = JSON.parse(raw);
    const now = Date.now();

    // Check if session has expired due to 20 min inactivity
    if (now > session.expiresAt || now - session.lastActivity > TIMEOUT_MS) {
      clearAdminSession();
      return null;
    }

    return session;
  } catch (err) {
    console.error("Error reading admin session:", err);
    return null;
  }
}

/**
 * Saves or updates admin session with fresh 20-minute expiration
 */
export function setAdminSession(user: AdminUser): AdminSession {
  const now = Date.now();
  const session: AdminSession = {
    user,
    lastActivity: now,
    expiresAt: now + TIMEOUT_MS,
  };

  const serialized = JSON.stringify(session);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SESSION_KEY, serialized);
      setCookie(COOKIE_NAME, serialized, TIMEOUT_MINUTES * 60);
    } catch (e) {
      console.error("Error saving admin session:", e);
    }
  }

  return session;
}

/**
 * Refreshes the activity timestamp and extends the session by 20 minutes
 */
export function touchAdminActivity(): void {
  if (typeof window === "undefined") return;

  const current = getAdminSession();
  if (!current) return;

  const now = Date.now();
  // Throttle updates to at most once every 5 seconds
  if (now - current.lastActivity < 5000) return;

  const updated: AdminSession = {
    ...current,
    lastActivity: now,
    expiresAt: now + TIMEOUT_MS,
  };

  const serialized = JSON.stringify(updated);
  try {
    localStorage.setItem(SESSION_KEY, serialized);
    setCookie(COOKIE_NAME, serialized, TIMEOUT_MINUTES * 60);
  } catch (e) {
    console.error("Error touching admin session:", e);
  }
}

/**
 * Clears the admin session (Logout)
 */
export function clearAdminSession(): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(SESSION_KEY);
      deleteCookie(COOKIE_NAME);
    } catch (e) {
      console.error("Error clearing admin session:", e);
    }
  }
}

/**
 * Perform login via Supabase Auth only (demo fallback removed for production security)
 */
export async function loginAdmin(
  email: string,
  password?: string
): Promise<{ user: AdminUser | null; error: Error | null }> {
  if (!email?.trim() || !password) {
    return { user: null, error: new Error("Unesite email adresu i lozinku.") };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session || !data.user) {
      return {
        user: null,
        error: new Error(
          error?.message === "Invalid login credentials"
            ? "Neispravna email adresa ili lozinka."
            : error?.message || "Neuspešna prijava. Proverite pristupne podatke."
        ),
      };
    }

    const user: AdminUser = {
      id: data.user.id,
      email: data.user.email || email.trim(),
      name:
        data.user.user_metadata?.name ||
        data.user.email?.split("@")[0] ||
        "Administrator",
      role: "Administrator",
    };
    setAdminSession(user);
    return { user, error: null };
  } catch (e: any) {
    return {
      user: null,
      error: new Error(e?.message || "Greška pri povezivanju sa serverom za autentifikaciju."),
    };
  }
}

/**
 * Lightweight hook for displaying remaining session seconds inside isolated timer leaf components,
 * preventing 1Hz re-renders of the entire AdminLayout or AdminBar.
 */
export function useSessionCountdown(): number {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);

  useEffect(() => {
    const update = () => {
      const current = getAdminSession();
      setRemainingSeconds(
        current ? Math.max(0, Math.floor((current.expiresAt - Date.now()) / 1000)) : 0
      );
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return remainingSeconds;
}

/**
 * React Hook for Admin Session state with 20-minute inactivity auto-logout
 */
export function useAdminAuth() {
  const [session, setSession] = useState<AdminSession | null>(null);

  useEffect(() => {
    setSession(getAdminSession());
  }, []);

  const logout = useCallback(async (dueToInactivity: boolean = false) => {
    clearAdminSession();
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore sign-out errors
    }
    setSession(null);

    if (dueToInactivity) {
      toast.warning("Vaša sesija je istekla", {
        description: "Automatski ste odjavljeni zbog neaktivnosti duže od 20 minuta.",
        duration: 8000,
      });
    } else {
      toast.success("Uspešno ste se odjavili.");
    }

    if (typeof window !== "undefined") {
      window.location.assign("/login");
    }
  }, []);

  // Listen for user activity to reset 20-minute inactivity timer
  useEffect(() => {
    if (!session) return;

    const handleActivity = () => {
      touchAdminActivity();
    };

    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));

    // Check expiration periodically without forcing 1Hz parent re-renders
    const interval = setInterval(() => {
      const current = getAdminSession();
      if (!current || current.expiresAt <= Date.now()) {
        logout(true);
      }
    }, 5000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      clearInterval(interval);
    };
  }, [session, logout]);

  // Sync session across tabs and storage events
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY) {
        setSession(getAdminSession());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return {
    isAuthenticated: !!session,
    user: session?.user || null,
    session,
    logout,
    resetTimer: () => {
      if (session) {
        const updated = setAdminSession(session.user);
        setSession(updated);
        toast.success("Sesija produžena za 20 minuta!");
      }
    },
  };
}
