"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { ResultsOverviewPayload } from "@/types/admin";

export default function ResultsControlPage() {
  const [data, setData] = useState<ResultsOverviewPayload | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadResults = useCallback(async () => {
    try {
      const res = await apiRequest<ResultsOverviewPayload>("/admin/results");
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat hasil.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncResults = () => {
      apiRequest<ResultsOverviewPayload>("/admin/results")
        .then((res) => {
          if (active) setData(res);
        })
        .catch((err) => {
          if (active) {
            setError(err instanceof Error ? err.message : "Gagal memuat hasil.");
          }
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
    }, 10000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncResults);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const togglePublish = async (nextState: boolean) => {
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        "/admin/results/publish",
        {
          method: "POST",
          body: JSON.stringify({ is_results_published: nextState }),
        }
      );
      setMessage(res.message);
      await loadResults();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah publikasi.");
    }
  };

  return (
    <AdminShell
      title="Pengelolaan & Publikasi Hasil Pemilihan"
      subtitle="Hanya menampilkan total agregat per pasangan calon. Pilihan suara individu tidak dapat diakses oleh siapa pun."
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

      {data && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Status Publikasi Website Informasi
              </p>
              <p className="mt-1 text-xl font-bold text-navy-900">
                {data.is_results_published
                  ? "TERBUKA (Dipublikasikan Resmi)"
                  : "TERKUNCI (Belum Dipublikasikan)"}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => void togglePublish(true)}
                disabled={data.is_results_published}
                className="rounded-xl bg-brand-blue px-5 py-2.5 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                Publikasikan Hasil Resmi
              </button>
              <button
                type="button"
                onClick={() => void togglePublish(false)}
                disabled={!data.is_results_published}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-navy-900 hover:bg-slate-100 disabled:opacity-50"
              >
                Tutup Publikasi
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Total Pemilih DPT
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-navy-900">
                {data.total_eligible_voters}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Total Suara Masuk (Anonim)
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-navy-900">
                {data.total_votes_cast}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Partisipasi
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-brand-blue">
                {data.turnout_percentage.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-navy-900">
              Rekapitulasi Agregat Pasangan Calon
            </h2>
            <div className="mt-5 space-y-4">
              {data.candidates.map((cand) => (
                <div
                  key={cand.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-mono text-xs font-bold text-brand-blue">
                        PASLON 0{cand.ballot_number}
                      </p>
                      <p className="font-bold text-navy-900">
                        {cand.president_name} &amp; {cand.vice_president_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xl font-bold text-navy-900">
                        {cand.percentage.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-500">
                        {cand.votes} suara
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
