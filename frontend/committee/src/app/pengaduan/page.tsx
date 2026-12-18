"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CommitteeShell } from "@/components/CommitteeShell";
import { apiRequest } from "@/lib/apiClient";
import { ComplaintItem } from "@/types/committee";

export default function CommitteeComplaintsPage() {
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [notesMap, setNotesMap] = useState<Record<number, string>>({});
  const [statusMap, setStatusMap] = useState<
    Record<number, ComplaintItem["status"]>
  >({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadComplaints = useCallback(async () => {
    const res = await apiRequest<{ complaints: ComplaintItem[] }>(
      "/committee/complaints"
    );
    setComplaints(res.complaints);
  }, []);

  useEffect(() => {
    let active = true;
    const syncComplaints = () => {
      apiRequest<{ complaints: ComplaintItem[] }>("/committee/complaints")
        .then((res) => {
          if (active) setComplaints(res.complaints);
        })
        .catch((err) => {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Gagal memuat pengaduan."
            );
          }
        });
    };

    syncComplaints();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncComplaints();
    };
    window.addEventListener("focus", syncComplaints);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncComplaints();
    }, 8000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncComplaints);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const handleSave = async (item: ComplaintItem) => {
    setError(null);
    setMessage(null);
    const nextStatus = statusMap[item.id] ?? item.status;
    const note = notesMap[item.id] ?? item.resolution_note ?? "";
    try {
      const res = await apiRequest<{ message: string }>(
        `/committee/complaints/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: nextStatus,
            resolution_note: note || null,
          }),
        }
      );
      setMessage(`${item.ticket_code}: ${res.message}`);
      await loadComplaints();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui pengaduan."
      );
    }
  };

  return (
    <CommitteeShell
      title="Pengelolaan Pengaduan & Laporan Mahasiswa"
      subtitle="Tindak lanjuti pengaduan DPT, teknis voting, maupun dugaan pelanggaran dari mahasiswa."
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

      {complaints.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada laporan atau pengaduan mahasiswa yang masuk.
        </div>
      ) : (
        <div className="space-y-4">
          {complaints.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-brand-blue">
                    {item.ticket_code}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                    {item.category}
                  </span>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-bold text-amber-900 uppercase">
                  {item.status}
                </span>
              </div>

              <h2 className="mt-3 text-base font-bold text-navy-900">
                {item.subject}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{item.message}</p>
              <p className="mt-2 text-xs text-slate-500">
                Pelapor:{" "}
                {item.is_anonymous
                  ? "Anonim"
                  : `${item.reporter_name} (${item.nim})`}{" "}
                &bull; {item.email}
              </p>

              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12">
                <select
                  value={statusMap[item.id] ?? item.status}
                  onChange={(e) =>
                    setStatusMap({
                      ...statusMap,
                      [item.id]: e.target.value as ComplaintItem["status"],
                    })
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold sm:col-span-3"
                >
                  <option value="open">Open</option>
                  <option value="in_review">Sedang Ditinjau</option>
                  <option value="resolved">Selesai</option>
                  <option value="rejected">Ditolak</option>
                </select>

                <input
                  type="text"
                  value={notesMap[item.id] ?? item.resolution_note ?? ""}
                  onChange={(e) =>
                    setNotesMap({ ...notesMap, [item.id]: e.target.value })
                  }
                  placeholder="Catatan penanganan / tindak lanjut panitia..."
                  className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-7"
                />

                <button
                  type="button"
                  onClick={() => void handleSave(item)}
                  className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 sm:col-span-2"
                >
                  Simpan
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </CommitteeShell>
  );
}
