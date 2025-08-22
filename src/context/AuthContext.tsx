"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthAPI, LoginRequest, RegisterRequest, Token, UserProfile } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/storage";
import { useRouter } from "next/navigation";

type AuthState = {
  user: UserProfile | null;
  loading: boolean;
  login: (payload: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

// PUBLIC_INTERFACE
export function useAuth(): AuthState {
  /** Access authentication state and actions. */
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// PUBLIC_INTERFACE
export function AuthProvider({ children }: { children: React.ReactNode }) {
  /** Provides authentication state and methods to descendant components. */
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshProfile = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await AuthAPI.me();
      setUser(me);
    } catch (err) {
      console.error("Failed to fetch profile", err);
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (payload: LoginRequest) => {
    setLoading(true);
    try {
      const tok: Token = await AuthAPI.login(payload);
      setToken(tok.access_token);
      await refreshProfile();
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [refreshProfile, router]);

  const register = useCallback(async (payload: RegisterRequest) => {
    setLoading(true);
    try {
      await AuthAPI.register(payload);
      // Automatically login after register
      await login({ email: payload.email, password: payload.password });
    } finally {
      setLoading(false);
    }
  }, [login]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    router.push("/login");
  }, [router]);

  const value = useMemo<AuthState>(() => ({
    user, loading, login, register, logout, refreshProfile,
  }), [user, loading, login, register, logout, refreshProfile]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
