"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { signOut as betterAuthSignOut, useSession } from "@/lib/auth-client";
import {
  ApiError,
  exchangeSessionForJwt,
  type ApiUser,
} from "@/lib/api";

interface AuthContextValue {
  user: ApiUser | null;
  token: string | null;
  loading: boolean;
  authError: string | null;
  refreshJwt: () => Promise<string | null>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const JWT_STORAGE_KEY = "raildesk_jwt";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending: sessionPending } = useSession();
  const [jwtState, setJwtState] = useState<{
    sessionId: string | null;
    user: ApiUser | null;
    token: string | null;
    loading: boolean;
    error: string | null;
  }>({
    sessionId: null,
    user: null,
    token: null,
    loading: false,
    error: null,
  });

  const activeSessionToken =
    typeof session?.session?.token === "string" ? session.session.token : null;
  const activeSessionId = session?.user?.id ?? null;

  const syncJwtFromSession = useCallback(
    async (
      sessionToken: string | null,
      sessionId: string | null
    ): Promise<string | null> => {
      if (!sessionId) {
        return null;
      }

      setJwtState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const res = await exchangeSessionForJwt(sessionToken ?? undefined);
        setJwtState({
          sessionId,
          token: res.token,
          user: res.user,
          loading: false,
          error: null,
        });
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(JWT_STORAGE_KEY, res.token);
        }
        return res.token;
      } catch (err) {
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(JWT_STORAGE_KEY);
        }
        let message = "Unable to verify session.";
        if (err instanceof ApiError && err.status === 403) {
          message = err.message;
          await betterAuthSignOut().catch(() => undefined);
        } else if (err instanceof Error) {
          message = err.message;
        }
        setJwtState({
          sessionId,
          token: null,
          user: null,
          loading: false,
          error: message,
        });
        return null;
      }
    },
    []
  );

  useEffect(() => {
    if (sessionPending || !activeSessionId) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await exchangeSessionForJwt(activeSessionToken ?? undefined);
        if (cancelled) return;
        setJwtState({
          sessionId: activeSessionId,
          token: res.token,
          user: res.user,
          loading: false,
          error: null,
        });
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(JWT_STORAGE_KEY, res.token);
        }
      } catch (err) {
        if (cancelled) return;
        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(JWT_STORAGE_KEY);
        }
        let message = "Unable to verify session.";
        if (err instanceof ApiError && err.status === 403) {
          message = err.message;
          await betterAuthSignOut().catch(() => undefined);
        } else if (err instanceof Error) {
          message = err.message;
        }
        setJwtState({
          sessionId: activeSessionId,
          token: null,
          user: null,
          loading: false,
          error: message,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionPending, activeSessionId, activeSessionToken]);

  const logout = useCallback(async () => {
    setJwtState({
      sessionId: null,
      user: null,
      token: null,
      loading: false,
      error: null,
    });
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(JWT_STORAGE_KEY);
    }
    await betterAuthSignOut();
  }, []);

  const refreshJwt = useCallback(async () => {
    return syncJwtFromSession(activeSessionToken, activeSessionId);
  }, [activeSessionToken, activeSessionId, syncJwtFromSession]);

  const clearAuthError = useCallback(() => {
    setJwtState((prev) => ({ ...prev, error: null }));
  }, []);

  const isSameSession = Boolean(activeSessionId && jwtState.sessionId === activeSessionId);

  return (
    <AuthContext.Provider
      value={{
        user: isSameSession ? jwtState.user : null,
        token: isSameSession ? jwtState.token : null,
        loading: sessionPending || jwtState.loading,
        authError: jwtState.error,
        refreshJwt,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}
