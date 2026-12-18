"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CandidateShell } from "@/components/CandidateShell";
import { apiFetchBlob, apiRequest } from "@/lib/apiClient";
import { CandidatePairDetail, RegistrationStatus } from "@/types/candidate";

const STATUS_META: Record<
  RegistrationStatus,
  { label: string; badgeClass: string; summary: string }
> = {
  draft: {
    label: "Draf Pendaftaran",
    badgeClass: "bg-slate-100 text-slate-700 ring-slate-300",
    summary:
      "Lengkapi formulir ketua, wakil ketua, visi-misi, foto, dan dokumen persyaratan sebelum mengirim pendaftaran.",
  },
  submitted: {
    label: "Menunggu Verifikasi Panitia",
    badgeClass: "bg-blue-50 text-brand-blue ring-blue-200",
    summary:
      "Berkas pendaftaran sudah dikirim dan sedang diperiksa kelengkapannya oleh Panitia Verifikasi.",
  },
  revision_required: {
    label: "Perlu Perbaikan Berkas",
    badgeClass: "bg-amber-50 text-amber-900 ring-amber-300",
    summary:
      "Panitia menemukan kekurangan atau ketidaksesuaian berkas. Silakan perbaiki data/dokumen dan kirim ulang.",
  },
  verified: {
    label: "Terverifikasi Panitia",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    summary:
      "Seluruh berkas telah dinyatakan lengkap oleh Panitia dan menunggu pengesahan resmi oleh Admin.",
  },
  approved: {
    label: "Disahkan Resmi sebagai Pasangan Calon",
    badgeClass: "bg-brand-blue text-white ring-brand-blue",
    summary:
      "Selamat! Pasangan calon Anda telah disahkan oleh Admin dan tampil pada portal informasi & voting.",
  },
  rejected: {
    label: "Ditolak",
    badgeClass: "bg-red-50 text-red-700 ring-red-200",
    summary:
      "Pengajuan pencalonan ditolak. Silakan hubungi sekretariat KPRM untuk informasi resmi.",
  },
};

export default function CandidateDashboardPage() {
  const [pair, setPair] = useState<CandidatePairDetail | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadPhotoPreview = useCallback(async () => {
    try {
      const blob = await apiFetchBlob("/candidate/photo");
      const objectUrl = URL.createObjectURL(blob);
      setPhotoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
    } catch {
      setPhotoPreviewUrl(null);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const res = await apiRequest<{ candidate_pair: CandidatePairDetail }>(
        "/candidate/profile"
      );
      setPair(res.candidate_pair);
      if (res.candidate_pair.photo_path) {
        await loadPhotoPreview();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data pencalonan."
      );
    }
  }, [loadPhotoPreview]);

  useEffect(() => {
    let active = true;
    const syncCandidateProfile = () => {
      apiRequest<{ candidate_pair: CandidatePairDetail }>("/candidate/profile")
        .then((res) => {
          if (!active) return;
          setPair(res.candidate_pair);
          if (res.candidate_pair.photo_path) {
            void loadPhotoPreview();
          }
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Gagal memuat data pencalonan."
            );
          }
        });
    };

    syncCandidateProfile();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncCandidateProfile();
    };
    window.addEventListener("focus", syncCandidateProfile);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncCandidateProfile();
    }, 8000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncCandidateProfile);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, [loadPhotoPreview]);

  const handleSubmitRegistration = async () => {
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{
        message: string;
        candidate_pair: CandidatePairDetail;
      }>("/candidate/submit", { method: "POST" });
      setPair(res.candidate_pair);
      setMessage(res.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengirim berkas pendaftaran."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusInfo = pair ? STATUS_META[pair.registration_status] : null;
  const canEditAndSubmit =
    pair &&
    (pair.registration_status === "draft" ||
      pair.registration_status === "revision_required");

  const checklist = pair
    ? [
        {
          label: "Biodata Ketua & Wakil Ketua",
          ready: Boolean(
            pair.president_name &&
              pair.president_nim &&
              pair.vice_president_name &&
              pair.vice_president_nim
          ),
          href: "/formulir",
        },
        {
          label: "Visi, Misi & Program Kerja",
          ready: Boolean(pair.vision && pair.missions && pair.missions.length > 0),
          href: "/formulir",
        },
        {
          label: "Foto Pasangan Calon",
          ready: Boolean(pair.photo_path),
          href: "/berkas",
        },
        {
          label: "Dokumen Persyaratan Terunggah",
          ready: (pair.documents?.length ?? 0) > 0,
          href: "/berkas",
        },
      ]
    : [];

  return (
    <CandidateShell
      title="Dashboard Pendaftaran Kandidat"
      subtitle="Pantau kelengkapan berkas, status verifikasi panitia, dan hasil pengesahan pasangan calon."
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      {pair && statusInfo && (
        <div className="space-y-6">
          {/* Status Verifikasi & Notifikasi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">
                  Status Verifikasi Saat Ini
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span
                    className={`inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold ring-1 ${statusInfo.badgeClass}`}
                  >
                    {statusInfo.label}
                  </span>
                  {pair.ballot_number && (
                    <span className="rounded-full bg-navy-900 px-3 py-1 font-mono text-xs font-bold text-white">
                      Nomor Urut 0{pair.ballot_number}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-slate-600">
                  {statusInfo.summary}
                </p>
              </div>

              {canEditAndSubmit && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmitRegistration()}
                  className="rounded-xl bg-brand-blue px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-navy-800 disabled:opacity-60"
                >
                  {submitting
                    ? "Mengirim..."
                    : pair.registration_status === "revision_required"
                      ? "Kirim Ulang Perbaikan Berkas"
                      : "Kirim Berkas Pendaftaran"}
                </button>
              )}
            </div>

            {pair.verification_notes && (
              <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-bold">
                  Catatan Pemeriksaan / Kekurangan Berkas dari Panitia:
                </p>
                <p className="mt-1 leading-relaxed">{pair.verification_notes}</p>
              </div>
            )}
          </section>

          {/* Checklist Kelengkapan & Ringkasan */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
              <h2 className="text-base font-bold text-navy-900">
                Checklist Kelengkapan Pendaftaran
              </h2>
              <div className="mt-4 space-y-3">
                {checklist.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition-colors hover:bg-slate-100"
                  >
                    <span className="text-sm font-semibold text-navy-900">
                      {item.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        item.ready
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {item.ready ? "Lengkap" : "Belum Lengkap"}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
              <h2 className="text-base font-bold text-navy-900">
                Ringkasan Pasangan Calon
              </h2>
              {photoPreviewUrl && (
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreviewUrl}
                    alt={`Foto ${pair.president_name} & ${pair.vice_president_name}`}
                    className="h-52 w-full object-cover object-top"
                  />
                </div>
              )}
              <dl className="mt-4 space-y-3 text-sm">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <dt className="text-xs font-semibold text-brand-blue uppercase">
                    Calon Ketua
                  </dt>
                  <dd className="mt-1 font-bold text-navy-900">
                    {pair.president_name}
                  </dd>
                  <dd className="text-xs text-slate-600">
                    {pair.president_nim ?? "-"} &bull;{" "}
                    {pair.president_program ?? "-"}
                  </dd>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5">
                  <dt className="text-xs font-semibold text-brand-blue uppercase">
                    Calon Wakil Ketua
                  </dt>
                  <dd className="mt-1 font-bold text-navy-900">
                    {pair.vice_president_name}
                  </dd>
                  <dd className="text-xs text-slate-600">
                    {pair.vice_president_nim ?? "-"} &bull;{" "}
                    {pair.vice_president_program ?? "-"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/formulir"
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100"
                >
                  {canEditAndSubmit ? "Edit Profil & Visi Misi" : "Lihat Formulir"}
                </Link>
                <Link
                  href="/berkas"
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100"
                >
                  {canEditAndSubmit ? "Kelola Foto & Dokumen" : "Lihat Berkas"}
                </Link>
                <button
                  type="button"
                  onClick={() => void loadProfile()}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Muat Ulang Status
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </CandidateShell>
  );
}
