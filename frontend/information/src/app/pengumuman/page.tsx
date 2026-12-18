"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ANNOUNCEMENTS } from "@/data/pemiraData";
import {
  ApiAnnouncement,
  fetchPublicJson,
  mapApiAnnouncements,
} from "@/lib/publicApi";
import { AnnouncementCategory, AnnouncementItem } from "@/types/pemira";
import { CloseIcon, MegaphoneIcon } from "@/components/ui/Icons";

const CATEGORIES: Array<"Semua" | AnnouncementCategory> = [
  "Semua",
  "Jadwal",
  "Kandidat",
  "Teknis Voting",
  "Hasil",
];

function AnnouncementsContent() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("highlight");

  const [announcements, setAnnouncements] =
    useState<AnnouncementItem[]>(ANNOUNCEMENTS);
  const [selectedCategory, setSelectedCategory] = useState<"Semua" | AnnouncementCategory>("Semua");
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState<AnnouncementItem | null>(() => {
    if (!initialSlug) return null;
    return ANNOUNCEMENTS.find((item) => item.slug === initialSlug) ?? null;
  });

  useEffect(() => {
    let active = true;
    const syncAnnouncements = () => {
      fetchPublicJson<{ announcements: ApiAnnouncement[] }>(
        "/public/announcements"
      )
        .then((res) => {
          if (!active || !res.announcements) return;
          const mapped = mapApiAnnouncements(res.announcements);
          setAnnouncements(mapped);
          if (initialSlug) {
            const matched = mapped.find((item) => item.slug === initialSlug);
            if (matched) setActiveItem(matched);
          }
        })
        .catch(() => {
          // Tetap tampilkan data awal jika API belum aktif.
        });
    };

    syncAnnouncements();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncAnnouncements();
    };
    window.addEventListener("focus", syncAnnouncements);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncAnnouncements();
    }, 5000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncAnnouncements);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, [initialSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements.filter((item) => {
      const matchesCategory =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.publishedBy.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [announcements, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold tracking-widest text-brand-blue uppercase">
          Informasi Resmi
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Pengumuman Resmi PEMIRA POLINELA
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Seluruh keputusan panitia, pemutakhiran DPT, jadwal verifikasi kandidat,
          serta ketentuan teknis pemungutan suara dipublikasikan secara resmi di sini.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? "bg-navy-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-80">
          <label htmlFor="search-announcement" className="sr-only">
            Cari pengumuman
          </label>
          <input
            id="search-announcement"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul atau kata kunci..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
          />
        </div>
      </div>

      {/* List Pengumuman */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-navy-900">
            Tidak ada pengumuman yang cocok dengan pencarian Anda.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kategori atau hapus kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-semibold text-brand-blue">
                      <MegaphoneIcon className="h-3.5 w-3.5" />
                      {item.category}
                    </span>
                    {item.isPinned && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        Penting
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {item.publishedAt}
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold leading-snug text-navy-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                <span className="text-slate-500">{item.publishedBy}</span>
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="font-semibold text-brand-blue hover:text-navy-900"
                >
                  Baca Detail &rarr;
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Detail Pengumuman */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-announcement-title"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="inline-block rounded-full bg-brand-blue/10 px-3 py-1 text-xs font-semibold text-brand-blue">
                  {activeItem.category}
                </span>
                <h2
                  id="modal-announcement-title"
                  className="mt-3 text-xl font-bold text-navy-900 sm:text-2xl"
                >
                  {activeItem.title}
                </h2>
                <p className="mt-1.5 text-xs text-slate-500">
                  Dipublikasikan {activeItem.publishedAt} oleh {activeItem.publishedBy}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Tutup detail pengumuman"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
              {activeItem.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PengumumanPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500 sm:px-6 lg:px-8">
          Memuat daftar pengumuman resmi...
        </div>
      }
    >
      <AnnouncementsContent />
    </Suspense>
  );
}
