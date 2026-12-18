"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { CommitteeReportRecord, ComplaintRecord } from "@/types/admin";

export default function ComplaintsAndReportsPage() {
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [reports, setReports] = useState<CommitteeReportRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ complaints: ComplaintRecord[] }>("/admin/complaints"),
      apiRequest<{ reports: CommitteeReportRecord[] }>("/admin/committee-reports"),
    ])
      .then(([compRes, repRes]) => {
        setComplaints(compRes.complaints);
        setReports(repRes.reports);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <AdminShell
      title="Pengaduan Mahasiswa & Laporan Panitia"
      subtitle="Pantau pengaduan publik yang masuk serta laporan kegiatan operasional dari panitia."
    >
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-navy-900">
            Pengaduan &amp; Aspirasi Masuk ({complaints.length})
          </h2>
          <div className="mt-4 space-y-3">
            {complaints.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada pengaduan yang masuk.
              </p>
            ) : (
              complaints.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-brand-blue">
                      {c.ticket_code}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-navy-900 uppercase">
                      {c.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-navy-900">
                    {c.subject}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{c.message}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Pelapor: {c.is_anonymous ? "Anonim" : `${c.reporter_name} (${c.nim})`} &bull; {c.category}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-navy-900">
            Laporan Kegiatan Panitia ({reports.length})
          </h2>
          <div className="mt-4 space-y-3">
            {reports.length === 0 ? (
              <p className="text-sm text-slate-500">
                Belum ada laporan kegiatan dari panitia.
              </p>
            ) : (
              reports.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-brand-blue">
                      {r.category}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-navy-900 uppercase">
                      {r.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-navy-900">
                    {r.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{r.summary}</p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Oleh: {r.author?.name ?? "-"}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
