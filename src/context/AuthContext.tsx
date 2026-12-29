import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, clearStoredTokens, flushOfflineQueue, getStoredTokens, setStoredTokens } from "../lib/api";
import { getOfflineQueue } from "../lib/offlineQueue";
import type { User } from "../types/api";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isOnline: boolean;
  queuedCount: number;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    region?: string,
    role?: "owner" | "vet_doctor",
    licenseNumber?: string,
    clinicName?: string
  ) => Promise<string | null>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  syncOfflineNow: () => Promise<number>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(() => getOfflineQueue().length);

  const syncOfflineNow = useCallback(async () => {
    const synced = await flushOfflineQueue();
    setQueuedCount(getOfflineQueue().length);
    return synced;
  }, []);

  const refreshUser = useCallback(async () => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api.getMe();
      setUser(me);
      await syncOfflineNow();
    } catch {
      clearStoredTokens();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [syncOfflineNow]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      void syncOfflineNow();
    };
    const handleOffline = () => setIsOnline(false);
    const handleStorage = () => setQueuedCount(getOfflineQueue().length);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("storage", handleStorage);
    const interval = window.setInterval(() => setQueuedCount(getOfflineQueue().length), 2000);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("storage", handleStorage);
      window.clearInterval(interval);
    };
  }, [syncOfflineNow]);

  const login = async (email: string, password: string) => {
    const tokens = await api.login({ email, password });
    setStoredTokens(tokens.access_token, tokens.refresh_token);
    setUser(tokens.user);
    await syncOfflineNow();
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    region = "US",
    role: "owner" | "vet_doctor" = "owner",
    licenseNumber?: string,
    clinicName?: string
  ) => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const tokens = await api.register({
      name,
      email,
      password,
      role,
      license_number: licenseNumber || undefined,
      clinic_name: clinicName || undefined,
      time_zone: tz,
      region,
    });
    setStoredTokens(tokens.access_token, tokens.refresh_token);
    setUser(tokens.user);
    return tokens.dev_verification_token ?? null;
  };

  const logout = () => {
    clearStoredTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isOnline, queuedCount, login, register, logout, refreshUser, syncOfflineNow }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
