"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CommitteeShell } from "@/components/CommitteeShell";
import { apiFetchBlob, apiRequest } from "@/lib/apiClient";
import { CandidateReviewItem } from "@/types/committee";

export default function CandidateVerificationPage() {
  const [candidates, setCandidates] = useState<CandidateReviewItem[]>([]);
  const [selected, setSelected] = useState<CandidateReviewItem | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [decision, setDecision] = useState<"verified" | "revision_required">(
    "verified"
  );
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCandidates = useCallback(async () => {
    const res = await apiRequest<{ candidates: CandidateReviewItem[] }>(
      "/committee/candidates"
    );
    setCandidates(res.candidates);
    return res.candidates;
  }, []);

  useEffect(() => {
    let active = true;
    const syncCandidates = () => {
      apiRequest<{ candidates: CandidateReviewItem[] }>("/committee/candidates")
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
    }, 8000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncCandidates);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const selectCandidate = async (cand: CandidateReviewItem) => {
    setSelected(cand);
    setNotes(cand.verification_notes ?? "");
    setDecision(
      cand.registration_status === "revision_required"
        ? "revision_required"
        : "verified"
    );
    setMessage(null);
    setError(null);

    if (cand.photo_path) {
      try {
        const blob = await apiFetchBlob(`/committee/candidates/${cand.id}/photo`);
        const url = URL.createObjectURL(blob);
        setPhotoUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } catch {
        setPhotoUrl(null);
      }
    } else {
      setPhotoUrl(null);
    }
  };

  const handleDownload = async (docId: number, filename: string) => {
    try {
      const blob = await apiFetchBlob(`/committee/documents/${docId}/download`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunduh berkas kandidat."
      );
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await apiRequest<{
        message: string;
        candidate: CandidateReviewItem;
      }>(`/committee/candidates/${selected.id}/verify`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          verification_notes: notes.trim() || null,
        }),
      });
      setMessage(res.message);
      setSelected(res.candidate);
      await loadCandidates();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan verifikasi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <CommitteeShell
      title="Verifikasi Data & Dokumen Kandidat"
      subtitle="Periksa biodata, foto pasangan, dan dokumen persyaratan. Pengesahan akhir dilakukan oleh Admin."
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
        {/* Daftar Kandidat */}
        <div className="space-y-3 lg:col-span-5">
          {candidates.map((cand) => {
            const isSelected = selected?.id === cand.id;
            return (
              <button
                key={cand.id}
                type="button"
                onClick={() => void selectCandidate(cand)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? "border-brand-blue bg-blue-50/70 ring-2 ring-brand-blue/20"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-brand-blue uppercase">
                    {cand.scope === "jurusan"
                      ? `Jurusan ${cand.department_name ?? "-"}`
                      : "BEM POLINELA"}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-navy-900 uppercase">
                    {cand.registration_status}
                  </span>
                </div>
                <p className="mt-2 font-bold text-navy-900">
                  {cand.president_name} &amp; {cand.vice_president_name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Dokumen terunggah: {cand.documents?.length ?? 0} berkas
                </p>
              </button>
            );
          })}
        </div>

        {/* Panel Pemeriksaan Detail */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Pilih salah satu bakal pasangan calon di sebelah kiri untuk
              memeriksa biodata dan berkas persyaratannya.
            </div>
          ) : (
            <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    {selected.president_name} &amp;{" "}
                    {selected.vice_president_name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Status saat ini:{" "}
                    <strong className="uppercase">
                      {selected.registration_status}
                    </strong>
                  </p>
                </div>
              </div>

              {photoUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoUrl}
                    alt="Foto pasangan calon"
                    className="h-56 w-full object-cover object-top"
                  />
                </div>
              )}

              <div className="grid gap-4 text-xs sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="font-bold text-brand-blue uppercase">
                    Calon Ketua
                  </p>
                  <p className="mt-1 font-bold text-navy-900">
                    {selected.president_name}
                  </p>
                  <p className="text-slate-600">
                    NIM: {selected.president_nim ?? "-"} (Angkatan{" "}
                    {selected.president_batch ?? "-"})
                  </p>
                  <p className="text-slate-600">
                    {selected.president_program ?? "-"} &bull;{" "}
                    {selected.president_department ?? "-"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="font-bold text-brand-blue uppercase">
                    Calon Wakil Ketua
                  </p>
                  <p className="mt-1 font-bold text-navy-900">
                    {selected.vice_president_name}
                  </p>
                  <p className="text-slate-600">
                    NIM: {selected.vice_president_nim ?? "-"} (Angkatan{" "}
                    {selected.vice_president_batch ?? "-"})
                  </p>
                  <p className="text-slate-600">
                    {selected.vice_president_program ?? "-"} &bull;{" "}
                    {selected.vice_president_department ?? "-"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase">
                  Dokumen Persyaratan ({selected.documents?.length ?? 0})
                </h3>
                <div className="mt-2 space-y-2">
                  {!selected.documents?.length ? (
                    <p className="text-xs text-slate-500">
                      Belum ada dokumen terunggah.
                    </p>
                  ) : (
                    selected.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-navy-900">
                            {doc.document_type} — {doc.original_filename}
                          </p>
                          <p className="text-slate-500">
                            {(doc.file_size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            void handleDownload(doc.id, doc.original_filename)
                          }
                          className="rounded-lg border border-slate-300 px-3 py-1 font-semibold text-navy-900 hover:bg-slate-100"
                        >
                          Periksa / Unduh
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {selected.registration_status !== "approved" && (
                <form
                  onSubmit={handleVerify}
                  className="space-y-3 border-t border-slate-200 pt-4 text-sm"
                >
                  <h3 className="text-xs font-bold text-navy-900 uppercase">
                    Keputusan Pemeriksaan Panitia
                  </h3>
                  <select
                    value={decision}
                    onChange={(e) =>
                      setDecision(
                        e.target.value as "verified" | "revision_required"
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="verified">
                      Berkas Lengkap &amp; Valid (Teruskan ke Admin)
                    </option>
                    <option value="revision_required">
                      Berkas Kurang / Minta Perbaikan Kandidat
                    </option>
                  </select>

                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Catatan hasil pemeriksaan atau daftar kekurangan berkas..."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50"
                  >
                    {submitting ? "Menyimpan..." : "Simpan Keputusan Verifikasi"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </CommitteeShell>
  );
}
