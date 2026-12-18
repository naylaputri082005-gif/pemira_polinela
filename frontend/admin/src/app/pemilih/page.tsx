"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { VoterAccount } from "@/types/admin";

export default function VotersManagementPage() {
  const [voters, setVoters] = useState<VoterAccount[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    nim_or_nip: "",
    department: "Teknologi Informasi",
    study_program: "D3 Manajemen Informatika",
    batch_year: "2024",
    password: "",
  });

  const loadVoters = useCallback(async () => {
    try {
      const res = await apiRequest<{ voters: VoterAccount[] }>("/admin/voters");
      setVoters(res.voters);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memuat data pemilih.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ voters: VoterAccount[] }>("/admin/voters")
      .then((res) => {
        if (active) setVoters(res.voters);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat data pemilih."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await apiRequest<{ message: string }>("/admin/voters", {
        method: "POST",
        body: JSON.stringify({ ...form, is_eligible: true }),
      });
      setStatusMsg(res.message);
      setForm({
        name: "",
        email: "",
        nim_or_nip: "",
        department: "Teknologi Informasi",
        study_program: "D3 Manajemen Informatika",
        batch_year: "2024",
        password: "",
      });
      await loadVoters();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal menambah pemilih.");
    }
  };

  const toggleEligibility = async (voter: VoterAccount) => {
    const currentEligible = voter.voter_profiles?.[0]?.is_eligible ?? true;
    try {
      await apiRequest(`/admin/voters/${voter.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_eligible: !currentEligible }),
      });
      await loadVoters();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memperbarui status DPT.");
    }
  };

  const toggleActive = async (voter: VoterAccount) => {
    try {
      await apiRequest(`/admin/voters/${voter.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !voter.is_active }),
      });
      await loadVoters();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memperbarui status akun.");
    }
  };

  return (
    <AdminShell
      title="Manajemen Akun Mahasiswa & DPT"
      subtitle="Kelola daftar pemilih tetap, keaktifan akun, dan status partisipasi (tanpa data pilihan suara)."
    >
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {statusMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleCreate}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-navy-900">
            Tambah Pemilih Baru (DPT)
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Nama Lengkap"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="NIM Mahasiswa"
              value={form.nim_or_nip}
              onChange={(e) => setForm({ ...form, nim_or_nip: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="email"
              required
              placeholder="Email Kampus"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Jurusan"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Program Studi"
              value={form.study_program}
              onChange={(e) => setForm({ ...form, study_program: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Angkatan (mis. 2024)"
              value={form.batch_year}
              onChange={(e) => setForm({ ...form, batch_year: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password Awal (min. 8 karakter)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800"
            >
              Simpan Pemilih
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-navy-900">
              Daftar Pemilih ({voters.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Mahasiswa</th>
                  <th className="px-4 py-3">Jurusan / Prodi</th>
                  <th className="px-4 py-3">Status DPT</th>
                  <th className="px-4 py-3">Partisipasi</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {voters.map((v) => {
                  const profile = v.voter_profiles?.[0];
                  const eligible = profile?.is_eligible ?? false;
                  const voted = profile?.has_voted ?? false;
                  return (
                    <tr key={v.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-navy-900">{v.name}</p>
                        <p className="font-mono text-xs text-slate-500">
                          {v.nim_or_nip} &bull; {v.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p>{v.department ?? "-"}</p>
                        <p>{v.study_program ?? "-"}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        <span
                          className={`rounded-full px-2.5 py-0.5 ${
                            eligible
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {eligible ? "Layak Pilih" : "Non-DPT"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        <span
                          className={`rounded-full px-2.5 py-0.5 ${
                            voted
                              ? "bg-brand-blue/10 text-brand-blue"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {voted ? "Sudah Memilih" : "Belum Memilih"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={() => void toggleEligibility(v)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-navy-900 hover:bg-slate-100"
                          >
                            {eligible ? "Cabut DPT" : "Aktifkan DPT"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleActive(v)}
                            className="rounded-lg border border-slate-300 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            {v.is_active ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
