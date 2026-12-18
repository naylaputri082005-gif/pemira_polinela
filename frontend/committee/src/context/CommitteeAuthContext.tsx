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
import { CommitteeUser } from "@/types/committee";

interface CommitteeAuthContextValue {
  user: CommitteeUser | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const CommitteeAuthContext = createContext<CommitteeAuthContextValue | null>(
  null
);

export function CommitteeAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<CommitteeUser | null>(null);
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

    apiRequest<{ user: CommitteeUser }>("/auth/me")
      .then((data) => {
        if (!active) return;
        if (data.user?.role !== "committee") {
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
    const data = await apiRequest<{ token: string; user: CommitteeUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          portal: "committee",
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
      // Abaikan jika token sudah expired.
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <CommitteeAuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </CommitteeAuthContext.Provider>
  );
}

export function useCommitteeAuth(): CommitteeAuthContextValue {
  const ctx = useContext(CommitteeAuthContext);
  if (!ctx) {
    throw new Error(
      "useCommitteeAuth harus digunakan di dalam CommitteeAuthProvider."
    );
  }
  return ctx;
}
