"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CommitteeShell } from "@/components/CommitteeShell";
import { apiRequest } from "@/lib/apiClient";
import { CommitteeReportItem } from "@/types/committee";

export default function CommitteeReportsPage() {
  const [reports, setReports] = useState<CommitteeReportItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Verifikasi Berkas");
  const [summary, setSummary] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    const res = await apiRequest<{ reports: CommitteeReportItem[] }>(
      "/committee/reports"
    );
    setReports(res.reports);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ reports: CommitteeReportItem[] }>("/committee/reports")
      .then((res) => {
        if (active) setReports(res.reports);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat laporan panitia."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const res = await apiRequest<{ message: string }>("/committee/reports", {
        method: "POST",
        body: JSON.stringify({ title, category, summary }),
      });
      setMessage(res.message);
      setTitle("");
      setSummary("");
      await loadReports();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengirim laporan ke Admin."
      );
    }
  };

  return (
    <CommitteeShell
      title="Pelaporan Kegiatan kepada Admin"
      subtitle="Kirim laporan progres verifikasi, kendala teknis, atau rekap operasional kepada Admin KPRM."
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
          onSubmit={handleSubmit}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-navy-900">
            Kirim Laporan Baru
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Judul Laporan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option value="Verifikasi Berkas">Verifikasi Berkas</option>
              <option value="Penanganan Pengaduan">Penanganan Pengaduan</option>
              <option value="Kesiapan Teknis">Kesiapan Teknis</option>
              <option value="Logistik & Dokumentasi">
                Logistik &amp; Dokumentasi
              </option>
            </select>
            <textarea
              rows={5}
              required
              minLength={10}
              placeholder="Ringkasan laporan kegiatan dan rekomendasi tindak lanjut..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-bold text-white hover:bg-navy-800"
            >
              Kirim Laporan ke Admin
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              Belum ada laporan kegiatan yang dikirim.
            </div>
          ) : (
            reports.map((rep) => (
              <article
                key={rep.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand-blue">
                    {rep.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-navy-900 uppercase">
                    {rep.status}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-navy-900">
                  {rep.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">{rep.summary}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </CommitteeShell>
  );
}
