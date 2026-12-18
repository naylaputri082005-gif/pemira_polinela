"use client";

import React, { useEffect, useState } from "react";
import { MOCK_ELECTION_RESULTS } from "@/data/pemiraData";
import { ChartBarIcon, LockIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import {
  ApiResultsResponse,
  fetchPublicJson,
  mapApiResults,
} from "@/lib/publicApi";
import { ElectionResultsPayload } from "@/types/pemira";

export default function HasilPemilihanPage() {
  const [results, setResults] = useState<ElectionResultsPayload>({
    ...MOCK_ELECTION_RESULTS,
    isPublished: false,
    candidates: [],
  });
  const [loading, setLoading] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    let active = true;
    const syncResults = () => {
      fetchPublicJson<ApiResultsResponse>("/public/results")
        .then((res) => {
          if (!active) return;
          setResults(mapApiResults(res));
          setApiConnected(true);
        })
        .catch(() => {
          // Tetap tampilkan status terkunci aman bila API tidak dapat dihubungi.
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    };

    syncResults();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncResults();
    };
    window.addEventListener("focus", syncResults);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncResults();
    }, 5000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncResults);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-blue uppercase">
            Transparansi Rekapitulasi
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Hasil &amp; Statistik Pemilihan Resmi
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Halaman ini dikendalikan langsung oleh status publikasi resmi dari
            backend. Selama masa voting atau sebelum pengesahan admin, angka
            perolehan suara tidak ditampilkan kepada publik.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            apiConnected
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
          }`}
        >
          {loading
            ? "Memeriksa status backend..."
            : apiConnected
              ? "Tersinkronisasi Backend"
              : "Mode Terkunci (Menunggu Koneksi Backend)"}
        </span>
      </div>

      {!results.isPublished ? (
        <section className="mx-auto mt-12 max-w-2xl rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <LockIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-navy-900">
            Hasil Pemilihan Belum Dipublikasikan
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {results.officialNote}
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
              <span className="text-slate-500">Status Backend</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                Terkunci Resmi
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-4">
              <span className="text-slate-500">Jadwal Pengumuman Resmi</span>
              <span className="font-semibold text-navy-900">
                {results.scheduledAnnouncementLabel}
              </span>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2.5">
              <ShieldCheckIcon className="h-5 w-5 text-emerald-700" />
              <span>
                <strong>Hasil Resmi Telah Disahkan:</strong> Angka di bawah ini
                bersumber langsung dari rekapitulasi resmi backend PEMIRA
                POLINELA.
              </span>
            </div>
            <span className="font-mono text-xs font-semibold">
              {results.scheduledAnnouncementLabel}
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Total Pemilih Terdaftar (DPT)
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-navy-900">
                {results.totalRegisteredVoters.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Total Suara Masuk
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-navy-900">
                {results.totalVotesCast.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Suara Sah
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-emerald-700">
                {results.validVotes.toLocaleString("id-ID")}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Tingkat Partisipasi
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-brand-blue">
                {results.turnoutPercentage.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2.5">
              <ChartBarIcon className="h-5 w-5 text-brand-blue" />
              <h2 className="text-xl font-bold text-navy-900">
                Perolehan Suara Pasangan Calon
              </h2>
            </div>

            <div className="mt-6 space-y-6">
              {results.candidates.map((cand) => (
                <div
                  key={cand.candidatePairId}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <span className="font-mono text-xs font-bold text-brand-blue">
                        PASLON 0{cand.ballotNumber}
                      </span>
                      <h3 className="text-lg font-bold text-navy-900">
                        {cand.presidentName} &amp; {cand.vicePresidentName}
                      </h3>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-mono text-2xl font-bold text-navy-900">
                        {cand.percentage.toFixed(1)}%
                      </p>
                      <p className="text-xs font-medium text-slate-500">
                        {cand.votes.toLocaleString("id-ID")} suara
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand-blue transition-all duration-500"
                      style={{ width: `${cand.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
