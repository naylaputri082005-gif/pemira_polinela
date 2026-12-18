"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CommitteeShell } from "@/components/CommitteeShell";
import { apiRequest } from "@/lib/apiClient";
import {
  CommitteeDashboardPayload,
  PublicOverviewMonitoring,
} from "@/types/committee";

export default function CommitteeDashboardPage() {
  const [dashboard, setDashboard] = useState<CommitteeDashboardPayload | null>(
    null
  );
  const [monitoring, setMonitoring] =
    useState<PublicOverviewMonitoring | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncDashboard = () => {
      Promise.all([
        apiRequest<CommitteeDashboardPayload>("/committee/dashboard"),
        apiRequest<PublicOverviewMonitoring>("/public/overview"),
      ])
        .then(([dashRes, monRes]) => {
          if (!active) return;
          setDashboard(dashRes);
          setMonitoring(monRes);
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : "Gagal memuat dashboard panitia."
            );
          }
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
    }, 8000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncDashboard);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const statCards = [
    {
      label: "Perlu Pemeriksaan / Revisi",
      value: dashboard?.stats.pending_verifications ?? "-",
      href: "/verifikasi",
    },
    {
      label: "Kandidat Terverifikasi",
      value: dashboard?.stats.verified_candidates ?? "-",
      href: "/verifikasi",
    },
    {
      label: "Pengaduan Perlu Ditangani",
      value: dashboard?.stats.open_complaints ?? "-",
      href: "/pengaduan",
    },
    {
      label: "Dokumentasi Kegiatan",
      value: dashboard?.stats.published_documentations ?? "-",
      href: "/dokumentasi",
    },
  ];

  return (
    <CommitteeShell
      title="Dashboard Panitia & Monitoring"
      subtitle="Ringkasan tugas operasional panitia dan pemantauan tahapan PEMIRA."
    >
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <p className="text-xs font-semibold text-slate-500 uppercase">
              {card.label}
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-navy-900">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Informasi Tugas Panitia */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">
            Informasi Tugas Operasional Panitia
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            {(dashboard?.tasks ?? []).map((task, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-900 font-mono text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Monitoring Pelaksanaan PEMIRA */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-navy-900">
              Monitoring Tahapan Pelaksanaan PEMIRA
            </h2>
            {monitoring?.election && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  monitoring.election.is_voting_open
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                Voting:{" "}
                {monitoring.election.is_voting_open ? "DIBUKA" : "BELUM DIBUKA"}
              </span>
            )}
          </div>

          <div className="mt-4 space-y-3">
            {(monitoring?.stages ?? []).map((stage) => (
              <div
                key={stage.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-brand-blue">
                    TAHAP 0{stage.order_number}
                  </span>
                  <p className="text-sm font-bold text-navy-900">
                    {stage.title}
                  </p>
                  <p className="text-xs text-slate-500">{stage.period_label}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    stage.status === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : stage.status === "active"
                        ? "bg-brand-blue text-white"
                        : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {stage.status === "completed"
                    ? "Selesai"
                    : stage.status === "active"
                      ? "Berlangsung"
                      : "Akan Datang"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </CommitteeShell>
  );
}
