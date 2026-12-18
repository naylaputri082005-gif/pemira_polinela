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
import { VoterUser } from "@/types/voting";

interface VoterAuthContextValue {
  user: VoterUser | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const VoterAuthContext = createContext<VoterAuthContextValue | null>(null);

export function VoterAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<VoterUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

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

    apiRequest<{ user: VoterUser }>("/auth/me")
      .then((data) => {
        if (!active) return;
        if (data.user?.role !== "voter") {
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
    const data = await apiRequest<{ token: string; user: VoterUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          portal: "voting",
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
      // Abaikan bila token sudah kedaluwarsa.
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <VoterAuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </VoterAuthContext.Provider>
  );
}

export function useVoterAuth(): VoterAuthContextValue {
  const ctx = useContext(VoterAuthContext);
  if (!ctx) {
    throw new Error(
      "useVoterAuth harus digunakan di dalam VoterAuthProvider."
    );
  }
  return ctx;
}
