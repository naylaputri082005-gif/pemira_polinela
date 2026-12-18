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
import { CandidateUser } from "@/types/candidate";

interface CandidateAuthContextValue {
  user: CandidateUser | null;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const CandidateAuthContext = createContext<CandidateAuthContextValue | null>(
  null
);

export function CandidateAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<CandidateUser | null>(null);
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

    apiRequest<{ user: CandidateUser }>("/auth/me")
      .then((data) => {
        if (!active) return;
        if (data.user?.role !== "candidate") {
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
    const data = await apiRequest<{ token: string; user: CandidateUser }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({
          identifier,
          password,
          portal: "candidate",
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
    <CandidateAuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </CandidateAuthContext.Provider>
  );
}

export function useCandidateAuth(): CandidateAuthContextValue {
  const ctx = useContext(CandidateAuthContext);
  if (!ctx) {
    throw new Error(
      "useCandidateAuth harus digunakan di dalam CandidateAuthProvider."
    );
  }
  return ctx;
}
