"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useVoterAuth } from "@/context/VoterAuthContext";
import { ApiError } from "@/lib/apiClient";

export default function VoterLoginPage() {
  const { user, isLoading, login } = useVoterAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [isLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      await login(identifier.trim(), password);
      router.replace("/");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          "Gagal terhubung ke server API PEMIRA. Pastikan backend Laravel berjalan di http://127.0.0.1:8000 (php artisan serve)."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="border-b border-slate-200 pb-5">
          <p className="text-xs font-bold tracking-widest text-brand-blue uppercase">
            PEMIRA POLINELA 2026
          </p>
          <h1 className="mt-1.5 text-2xl font-bold text-navy-900">
            Login Bilik Suara Pemilih
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            Masuk menggunakan NIM atau email mahasiswa terdaftar. Hak pilih
            divalidasi oleh server backend dan pilihan suara dirahasiakan.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="identifier"
              className="block text-xs font-semibold text-slate-700 uppercase"
            >
              Username
            </label>
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Username"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-slate-700 uppercase"
            >
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
          >
            {submitting ? "Memverifikasi Identitas..." : "Masuk untuk Memilih"}
          </button>
        </form>
      </div>
    </div>
  );
}
