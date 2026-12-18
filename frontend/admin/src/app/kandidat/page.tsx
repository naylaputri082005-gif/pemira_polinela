"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { CandidatePairRecord } from "@/types/admin";

export default function CandidatesManagementPage() {
  const [candidates, setCandidates] = useState<CandidatePairRecord[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ballotInputs, setBallotInputs] = useState<Record<number, string>>({});

  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    nim_or_nip: "",
    password: "",
    scope: "bem" as "bem" | "jurusan",
    department_name: "",
    president_name: "",
    vice_president_name: "",
  });

  const loadCandidates = useCallback(async () => {
    try {
      const res = await apiRequest<{ candidates: CandidatePairRecord[] }>(
        "/admin/candidates"
      );
      setCandidates(res.candidates);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data kandidat.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncCandidates = () => {
      apiRequest<{ candidates: CandidatePairRecord[] }>("/admin/candidates")
        .then((res) => {
          if (active) setCandidates(res.candidates);
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Gagal memuat data kandidat."
            );
          }
        });
    };

    syncCandidates();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncCandidates();
    };
    window.addEventListener("focus", syncCandidates);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncCandidates();
    }, 10000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncCandidates);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        "/admin/candidate-accounts",
        {
          method: "POST",
          body: JSON.stringify(inviteForm),
        }
      );
      setMessage(res.message);
      setInviteForm({
        name: "",
        email: "",
        nim_or_nip: "",
        password: "",
        scope: "bem",
        department_name: "",
        president_name: "",
        vice_president_name: "",
      });
      await loadCandidates();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengaktifkan akun kandidat."
      );
    }
  };

  const handleDecision = async (
    candidateId: number,
    decision: "approved" | "rejected"
  ) => {
    setMessage(null);
    setError(null);
    const ballotNumber = Number(ballotInputs[candidateId] || "1");
    try {
      const res = await apiRequest<{ message: string }>(
        `/admin/candidates/${candidateId}/approve`,
        {
          method: "POST",
          body: JSON.stringify({
            ballot_number: ballotNumber,
            pair_name: `Pasangan Calon Nomor Urut ${ballotNumber}`,
            decision,
          }),
        }
      );
      setMessage(res.message);
      await loadCandidates();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan pengesahan."
      );
    }
  };

  return (
    <AdminShell
      title="Manajemen Kandidat & Pengesahan"
      subtitle="Aktivasi akun undangan pendaftaran kandidat dan pengesahan pasangan calon terverifikasi."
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
          onSubmit={handleInvite}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4"
        >
          <h2 className="text-base font-bold text-navy-900">
            Aktivasi Akun Kandidat Baru
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Label Akun (mis. Akun Paslon 03)"
              value={inviteForm.name}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, name: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Kode Undangan / ID (mis. KND-003)"
              value={inviteForm.nim_or_nip}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, nim_or_nip: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="email"
              required
              placeholder="Email Kandidat"
              value={inviteForm.email}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, email: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password Sementara"
              value={inviteForm.password}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, password: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <select
              value={inviteForm.scope}
              onChange={(e) =>
                setInviteForm({
                  ...inviteForm,
                  scope: e.target.value as "bem" | "jurusan",
                })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option value="bem">Lingkup BEM / Utama</option>
              <option value="jurusan">Lingkup Jurusan (HMJ)</option>
            </select>
            {inviteForm.scope === "jurusan" && (
              <input
                type="text"
                placeholder="Nama Jurusan"
                value={inviteForm.department_name}
                onChange={(e) =>
                  setInviteForm({
                    ...inviteForm,
                    department_name: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            )}
            <input
              type="text"
              required
              placeholder="Nama Calon Ketua"
              value={inviteForm.president_name}
              onChange={(e) =>
                setInviteForm({ ...inviteForm, president_name: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Nama Calon Wakil Ketua"
              value={inviteForm.vice_president_name}
              onChange={(e) =>
                setInviteForm({
                  ...inviteForm,
                  vice_president_name: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800"
            >
              Aktifkan Akun Pendaftaran
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-8">
          {candidates.map((cand) => (
            <div
              key={cand.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-bold text-brand-blue uppercase">
                    {cand.scope === "jurusan"
                      ? `Jurusan ${cand.department_name ?? "-"}`
                      : "Lingkup BEM"}
                    {cand.ballot_number ? ` • No. Urut 0${cand.ballot_number}` : ""}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-navy-900">
                    {cand.president_name} &amp; {cand.vice_president_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Akun: {cand.owner?.email ?? "-"} &bull; Berkas:{" "}
                    {cand.documents?.length ?? 0} dokumen
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-navy-900 uppercase">
                  {cand.registration_status}
                </span>
              </div>

              {cand.verification_notes && (
                <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  Catatan Panitia: {cand.verification_notes}
                </p>
              )}

              {cand.registration_status === "verified" && (
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    placeholder="No. Urut"
                    value={ballotInputs[cand.id] ?? ""}
                    onChange={(e) =>
                      setBallotInputs({
                        ...ballotInputs,
                        [cand.id]: e.target.value,
                      })
                    }
                    className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => void handleDecision(cand.id, "approved")}
                    className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white hover:bg-navy-800"
                  >
                    Sahkan Paslon
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDecision(cand.id, "rejected")}
                    className="rounded-xl border border-red-300 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    Tolak
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
