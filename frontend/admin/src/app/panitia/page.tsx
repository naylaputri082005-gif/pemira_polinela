"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { CommitteeAccount } from "@/types/admin";

export default function CommitteeManagementPage() {
  const [items, setItems] = useState<CommitteeAccount[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    nim_or_nip: "",
    password: "",
  });

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ committee_users: CommitteeAccount[] }>(
        "/admin/committee"
      );
      setItems(res.committee_users);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat akun panitia.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ committee_users: CommitteeAccount[] }>("/admin/committee")
      .then((res) => {
        if (active) setItems(res.committee_users);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat akun panitia."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>("/admin/committee", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMessage(res.message);
      setForm({ name: "", email: "", nim_or_nip: "", password: "" });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat akun panitia.");
    }
  };

  return (
    <AdminShell
      title="Manajemen Akun Panitia"
      subtitle="Akun panitia terpisah dari akun admin dan hanya memiliki hak verifikasi serta operasional."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-navy-900">
            Buat Akun Panitia Baru
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Nama Petugas Panitia"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Kode / NIM Panitia (mis. PAN-002)"
              value={form.nim_or_nip}
              onChange={(e) => setForm({ ...form, nim_or_nip: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="email"
              required
              placeholder="Email Panitia"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Kata Sandi (min. 8 karakter)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800"
            >
              Tambah Panitia
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">
              Daftar Akun Panitia ({items.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div>
                  <p className="font-semibold text-navy-900">{item.name}</p>
                  <p className="font-mono text-xs text-slate-500">
                    {item.nim_or_nip} &bull; {item.email}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    item.is_active
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
