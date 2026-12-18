"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CandidateBallotCard } from "@/components/CandidateBallotCard";
import { useVoterAuth } from "@/context/VoterAuthContext";
import { apiRequest } from "@/lib/apiClient";
import {
  CastBallotResponse,
  VotingCandidateItem,
  VotingStatusPayload,
} from "@/types/voting";

export default function VotingPortalPage() {
  const { user, isLoading, logout } = useVoterAuth();
  const router = useRouter();

  const [status, setStatus] = useState<VotingStatusPayload | null>(null);
  const [candidates, setCandidates] = useState<VotingCandidateItem[]>([]);
  const [detailCandidate, setDetailCandidate] =
    useState<VotingCandidateItem | null>(null);
  const [confirmCandidate, setConfirmCandidate] =
    useState<VotingCandidateItem | null>(null);
  const [casting, setCasting] = useState(false);
  const [castSuccessMsg, setCastSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const syncVotingState = () => {
      Promise.all([
        apiRequest<VotingStatusPayload>("/voting/status"),
        apiRequest<{ candidates: VotingCandidateItem[] }>("/voting/candidates"),
      ])
        .then(([statusRes, candRes]) => {
          if (!active) return;
          setStatus(statusRes);
          setCandidates(candRes.candidates);
          setErrorMsg(null);
        })
        .catch((err) => {
          if (active) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : "Gagal memverifikasi status hak pilih."
            );
          }
        });
    };

    syncVotingState();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncVotingState();
    };
    window.addEventListener("focus", syncVotingState);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncVotingState();
    }, 5000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncVotingState);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, [user]);

  const handleConfirmVote = async () => {
    if (!confirmCandidate || casting) return;
    setErrorMsg(null);
    setCasting(true);

    try {
      const res = await apiRequest<CastBallotResponse>("/voting/cast", {
        method: "POST",
        body: JSON.stringify({
          candidate_pair_id: confirmCandidate.id,
        }),
      });

      setCastSuccessMsg(res.message);
      setConfirmCandidate(null);
      setStatus((prev) =>
        prev
          ? {
              ...prev,
              has_voted: true,
              voted_at: res.voted_at,
              participation_receipt: res.participation_receipt,
            }
          : prev
      );
    } catch (err) {
      setConfirmCandidate(null);
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mengirimkan suara."
      );
    } finally {
      setCasting(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Memverifikasi identitas pemilih...
      </div>
    );
  }

  const canVoteNow =
    Boolean(status?.is_eligible) &&
    Boolean(status?.is_voting_open) &&
    !status?.has_voted;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header Bilik Suara */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-bold tracking-tight text-navy-900">
              E-VOTING PEMIRA POLINELA
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              {status?.election?.period_label ?? "Pemilihan Raya Mahasiswa"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs sm:block">
              <p className="font-bold text-navy-900">{user.name}</p>
              <p className="font-mono text-slate-500">
                {user.nim_or_nip ?? user.email} &bull; {user.department ?? "-"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-navy-900 transition-colors hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {errorMsg && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Ringkasan Identitas & Validasi Hak Pilih */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-wider text-brand-blue uppercase">
                Dashboard Pemilih Terverifikasi
              </p>
              <h1 className="mt-1 text-xl font-bold text-navy-900 sm:text-2xl">
                Selamat Datang, {user.name}
              </h1>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                NIM: <span className="font-mono font-semibold">{user.nim_or_nip ?? "-"}</span>{" "}
                &bull; {user.study_program ?? "-"} ({user.department ?? "-"})
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span
                className={`rounded-full px-3 py-1 ${
                  status?.is_eligible
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {status?.is_eligible ? "Terdaftar di DPT" : "Tidak Memenuhi Syarat DPT"}
              </span>
              <span
                className={`rounded-full px-3 py-1 ${
                  status?.is_voting_open
                    ? "bg-brand-blue text-white"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                {status?.is_voting_open
                  ? "Pemungutan Suara Dibuka"
                  : "Voting Sedang Ditutup"}
              </span>
              <span
                className={`rounded-full px-3 py-1 ${
                  status?.has_voted
                    ? "bg-navy-900 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {status?.has_voted ? "Hak Pilih Telah Digunakan" : "Belum Memilih"}
              </span>
            </div>
          </div>
        </section>

        {/* Kondisi 1: Sudah Memilih -> Notifikasi Penerimaan Suara & Logout */}
        {status?.has_voted ? (
          <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
              ✓
            </div>
            <h2 className="mt-4 text-2xl font-bold text-navy-900">
              {castSuccessMsg ?? "Suara Anda Telah Tercatat"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Hak pilih Anda untuk{" "}
              <strong>{status.election?.period_label ?? "PEMIRA POLINELA"}</strong>{" "}
              telah digunakan. Demi kerahasiaan, sistem tidak menyimpan ataupun
              menampilkan pasangan calon yang Anda pilih.
            </p>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs sm:text-sm">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <span className="text-slate-500">Kode Bukti Partisipasi</span>
                <span className="font-mono font-bold text-navy-900">
                  {status.participation_receipt ?? "-"}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-slate-500">Waktu Tercatat</span>
                <span className="font-medium text-navy-900">
                  {status.voted_at
                    ? new Date(status.voted_at).toLocaleString("id-ID")
                    : "-"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              className="mt-6 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-800"
            >
              Logout Aman Sekarang
            </button>
          </section>
        ) : !status?.is_eligible ? (
          <section className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h2 className="text-xl font-bold text-navy-900">
              Hak Pilih Tidak Aktif
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Akun Anda tidak terdaftar sebagai pemilih sah pada Daftar Pemilih
              Tetap (DPT). Hubungi panitia apabila terdapat kekeliruan data.
            </p>
          </section>
        ) : (
          /* Kondisi 2: Menampilkan Daftar Pasangan Calon */
          <section className="space-y-6">
            {!status?.is_voting_open && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
                <strong>Pemungutan Suara Belum Dibuka:</strong> Anda dapat
                meninjau profil, visi, dan misi pasangan calon di bawah ini.
                Tombol pemilihan akan aktif otomatis saat masa voting dibuka
                oleh Admin pada backend.
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-2">
              {candidates.map((cand) => (
                <CandidateBallotCard
                  key={cand.id}
                  candidate={cand}
                  canVote={canVoteNow}
                  onViewDetail={setDetailCandidate}
                  onSelectVote={setConfirmCandidate}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Modal Detail Visi, Misi & Program Kerja */}
      {detailCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-brand-blue uppercase">
                  Pasangan Calon Nomor Urut 0{detailCandidate.ballot_number}
                </p>
                <h2 className="mt-1 text-xl font-bold text-navy-900">
                  {detailCandidate.president_name} &amp;{" "}
                  {detailCandidate.vice_president_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailCandidate(null)}
                className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm text-slate-700">
              <div>
                <h3 className="text-xs font-bold text-brand-blue uppercase">
                  Visi
                </h3>
                <p className="mt-1.5 leading-relaxed">
                  {detailCandidate.vision ?? "-"}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-brand-blue uppercase">
                  Misi
                </h3>
                <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                  {detailCandidate.missions.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>

              {detailCandidate.work_programs.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-brand-blue uppercase">
                    Program Kerja
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-5">
                    {detailCandidate.work_programs.map((wp, idx) => (
                      <li key={idx}>{wp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setDetailCandidate(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-navy-900 hover:bg-slate-100"
              >
                Tutup
              </button>
              {canVoteNow && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = detailCandidate;
                    setDetailCandidate(null);
                    setConfirmCandidate(chosen);
                  }}
                  className="rounded-xl bg-brand-blue px-5 py-2 text-xs font-bold text-white hover:bg-navy-800"
                >
                  Pilih Paslon 0{detailCandidate.ballot_number}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Pilihan Akhir */}
      {confirmCandidate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <p className="text-xs font-bold tracking-wider text-amber-700 uppercase">
              Konfirmasi Pilihan Akhir
            </p>
            <h2 className="mt-2 text-xl font-bold text-navy-900">
              Kirim Suara untuk Paslon Nomor Urut 0
              {confirmCandidate.ballot_number}?
            </h2>
            <p className="mt-2 text-sm font-semibold text-brand-blue">
              {confirmCandidate.president_name} &amp;{" "}
              {confirmCandidate.vice_president_name}
            </p>
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              Suara yang telah dikirim bersifat final, tidak dapat diubah atau
              dibatalkan, serta dipisahkan secara permanen dari identitas Anda.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={casting}
                onClick={() => setConfirmCandidate(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-navy-900 hover:bg-slate-100 disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={casting}
                onClick={() => void handleConfirmVote()}
                className="rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                {casting ? "Mencatat Suara..." : "Ya, Kirim Suara Saya"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
