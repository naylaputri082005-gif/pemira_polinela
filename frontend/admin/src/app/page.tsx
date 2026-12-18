"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { DashboardSummary, ElectionConfig } from "@/types/admin";

export default function AdminDashboardPage() {
  const [election, setElection] = useState<ElectionConfig | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncDashboard = () => {
      apiRequest<{ election: ElectionConfig | null; summary: DashboardSummary }>(
        "/admin/dashboard"
      )
        .then((res) => {
          if (!active) return;
          setElection(res.election);
          setSummary(res.summary);
        })
        .catch((err: Error) => {
          if (active) setError(err.message);
        });
    };

    syncDashboard();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncDashboard();
    };
    window.addEventListener("focus", syncDashboard);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncDashboard();
    }, 10000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncDashboard);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const cards = [
    {
      label: "Total Pemilih Terdaftar (DPT)",
      value: summary ? summary.total_eligible_voters.toLocaleString("id-ID") : "-",
      href: "/pemilih",
    },
    {
      label: "Sudah Menggunakan Hak Pilih",
      value: summary ? summary.total_voted.toLocaleString("id-ID") : "-",
      href: "/pemilih",
    },
    {
      label: "Persentase Partisipasi",
      value: summary ? `${summary.turnout_percentage.toFixed(1)}%` : "-",
      href: "/hasil",
    },
    {
      label: "Pasangan Calon Terdaftar",
      value: summary ? summary.total_candidate_pairs.toLocaleString("id-ID") : "-",
      href: "/kandidat",
    },
    {
      label: "Akun Panitia Aktif",
      value: summary ? summary.total_committee_accounts.toLocaleString("id-ID") : "-",
      href: "/panitia",
    },
    {
      label: "Pengaduan Perlu Tindak Lanjut",
      value: summary ? summary.open_complaints.toLocaleString("id-ID") : "-",
      href: "/pengaduan",
    },
  ];

  return (
    <AdminShell
      title="Dashboard Statistik Admin"
      subtitle="Ringkasan status pelaksanaan PEMIRA POLINELA tanpa data pilihan suara individu."
    >
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {election && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <p className="text-xs font-bold text-brand-blue uppercase">
              {election.period_label}
            </p>
            <h2 className="mt-1 text-lg font-bold text-navy-900">
              {election.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span
              className={`rounded-full px-3 py-1 ${
                (election.is_voting_currently_open ?? election.is_voting_open)
                  ? "bg-emerald-100 text-emerald-800"
                  : election.is_voting_open
                    ? "bg-amber-100 text-amber-900"
                    : "bg-slate-100 text-slate-700"
              }`}
            >
              Masa Voting:{" "}
              {(election.is_voting_currently_open ?? election.is_voting_open)
                ? "DIBUKA"
                : election.is_voting_open
                  ? "MENUNGGU JADWAL"
                  : "DITUTUP"}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                election.is_results_published
                  ? "bg-brand-blue text-white"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              Publikasi Hasil:{" "}
              {election.is_results_published ? "TERBUKA" : "TERKUNCI"}
            </span>
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase">
              {card.label}
            </p>
            <p className="mt-3 font-mono text-3xl font-bold text-navy-900">
              {card.value}
            </p>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
