"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { UserRole, hasPermission, canViewFinancials, maskFinancials, Permission } from "./rbac";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  role: UserRole;
  setRole: (role: UserRole) => void;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  role: 'owner',
  setRole: () => {},
  loading: true,
  signOut: async () => {},
});

/**
 * A refresh token the server has rejected can never be recovered. Detect it so
 * the stale copy can be dropped instead of being retried on every page load.
 */
function clearStaleLocalStorage() {
  if (typeof window === "undefined") return;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith("sb-") || key.includes("supabase"))) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage quota or access errors
  }
}

function isStaleRefreshToken(error: unknown): boolean {
  if (!error) return false;
  const message = typeof error === "string"
    ? error.toLowerCase()
    : ((error as { message?: string; error_description?: string })?.message ||
       (error as { message?: string; error_description?: string })?.error_description ||
       "").toLowerCase();
  return (
    message.includes("refresh token") ||
    message.includes("invalid_grant") ||
    message.includes("not found") ||
    message.includes("session from session id") ||
    message.includes("jwt expired")
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRoleState] = useState<UserRole>('owner');
  const [loading, setLoading] = useState(true);

  const roleKey = (userId: string) => `forecastify_user_role:${userId}`;

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    if (typeof window !== "undefined" && user) {
      localStorage.setItem(roleKey(user.id), newRole);
    }
  };

  useEffect(() => {
    let active = true;
    // Old builds stored one role for the whole browser, which leaked between accounts.
    if (typeof window !== "undefined") localStorage.removeItem("forecastify_user_role");

    /**
     * Loads role + makes sure a profile row exists. Runs OUTSIDE the
     * onAuthStateChange callback: awaiting Supabase calls inside that callback
     * can dead-lock the client and leave the app stuck on "Preparing your store".
     */
    const loadProfile = async (u: User) => {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", u.id)
          .maybeSingle();
        if (!active) return;

        if (!profile) {
          // Users created before the sign-up trigger existed, or if it failed.
          const m = u.user_metadata || {};
          await supabase.from("profiles").upsert(
            {
              id: u.id,
              full_name: m.full_name ?? null,
              phone: m.phone ?? null,
              store_name: m.store_name ?? null,
              store_category: m.store_category ?? "Grocery & Supermarket",
              city: m.city ?? null,
              state: m.state ?? null,
              pincode: m.pincode ?? null,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );
        }

        const saved = typeof window !== "undefined" ? (localStorage.getItem(roleKey(u.id)) as UserRole | null) : null;
        const resolved = (saved || profile?.role || u.user_metadata?.role || "owner") as UserRole;
        if (active) setRoleState(resolved);
      } catch (err) {
        console.warn("Could not load profile:", err);
      }
    };

    const applySession = (next: Session | null) => {
      if (!active) return;
      setSession(next);
      setUser(next?.user ?? null);
      if (!next?.user) setRoleState("owner");
      setLoading(false);
      if (next?.user) {
        const u = next.user;
        setTimeout(() => { if (active) loadProfile(u); }, 0);
      }
    };

    const handleStaleToken = async (err: unknown) => {
      if (isStaleRefreshToken(err)) {
        clearStaleLocalStorage();
        await supabase.auth.signOut({ scope: "local" }).catch(() => {});
      }
      applySession(null);
    };

    const resolveSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          await handleStaleToken(error);
          return;
        }
        applySession(data.session);
      } catch (err) {
        await handleStaleToken(err);
      }
    };

    resolveSession();

    // Must stay synchronous - see loadProfile above.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "SIGNED_OUT" || !nextSession) {
        applySession(null);
      } else {
        applySession(nextSession);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    } finally {
      clearStaleLocalStorage();
      // Store/org selection belongs to the account that just left.
      try {
        document.cookie.split(";").forEach((c) => {
          const name = c.split("=")[0].trim();
          if (name.startsWith("forecastify_active")) {
            document.cookie = `${name}=; path=/; max-age=0`;
          }
        });
        Object.keys(localStorage)
          .filter((k) => k.startsWith("forecastify_active"))
          .forEach((k) => localStorage.removeItem(k));
      } catch {
        // ignore
      }
      setRoleState("owner");
    }
  };

  return (
    <AuthContext.Provider value={{ user, session, role, setRole, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

export function useRBAC() {
  const { role, setRole } = useAuth();
  return {
    role,
    setRole,
    can: (permission: Permission) => hasPermission(role, permission),
    canViewFinancials: canViewFinancials(role),
    maskFinancials: <T extends Record<string, any>>(data: T) => maskFinancials(data, role),
  };
}

