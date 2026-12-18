"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { AnnouncementRecord } from "@/types/admin";

export default function ContentManagementPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Jadwal");
  const [summary, setSummary] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await apiRequest<{ announcements: AnnouncementRecord[] }>(
        "/admin/announcements"
      );
      setAnnouncements(res.announcements);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengumuman.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ announcements: AnnouncementRecord[] }>("/admin/announcements")
      .then((res) => {
        if (active) setAnnouncements(res.announcements);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat pengumuman."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const paragraphs = bodyText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const res = await apiRequest<{ message: string }>("/admin/announcements", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          summary,
          content: paragraphs.length > 0 ? paragraphs : [summary],
          is_pinned: isPinned,
          is_published: true,
        }),
      });
      setMessage(res.message);
      setTitle("");
      setSummary("");
      setBodyText("");
      setIsPinned(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan pengumuman.");
    }
  };

  return (
    <AdminShell
      title="Manajemen Berita & Pengumuman"
      subtitle="Publikasikan siaran resmi yang tampil pada Website Informasi publik."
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
            Buat Pengumuman Baru
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Judul Pengumuman"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option value="Jadwal">Jadwal</option>
              <option value="Kandidat">Kandidat</option>
              <option value="Teknis Voting">Teknis Voting</option>
              <option value="Hasil">Hasil</option>
            </select>
            <textarea
              rows={2}
              required
              placeholder="Ringkasan singkat"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <textarea
              rows={5}
              required
              placeholder="Isi lengkap pengumuman (pisahkan paragraf dengan baris baru)"
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Sematkan sebagai Pengumuman Penting</span>
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800"
            >
              Publikasikan Pengumuman
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {announcements.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-brand-blue/10 px-3 py-1 font-semibold text-brand-blue">
                  {item.category}
                </span>
                {item.is_pinned && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                    Disematkan
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-base font-bold text-navy-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">{item.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
