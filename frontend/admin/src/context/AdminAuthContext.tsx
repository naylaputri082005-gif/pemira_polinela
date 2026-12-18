"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  apiRequest,
  getStoredToken,
  setStoredToken,
} from "@/lib/apiClient";
import { AdminUser } from "@/types/admin";

interface AdminAuthContextValue {
  user: AdminUser | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await apiRequest<{ user: AdminUser }>("/auth/me");
      if (data.user?.role !== "admin") {
        setStoredToken(null);
        setUser(null);
      } else {
        setUser(data.user);
      }
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = getStoredToken();
    if (!token) {
      Promise.resolve().then(() => {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }

    apiRequest<{ user: AdminUser }>("/auth/me")
      .then((data) => {
        if (!active) return;
        if (data.user?.role !== "admin") {
          setStoredToken(null);
          setUser(null);
        } else {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (!active) return;
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const data = await apiRequest<{ token: string; user: AdminUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          portal: "admin",
        }),
      }
    );

    setStoredToken(data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Tetap bersihkan token lokal bila sesi server sudah kedaluwarsa.
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ user, isLoading, login, logout, refreshProfile }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth harus digunakan di dalam AdminAuthProvider.");
  }
  return ctx;
}
