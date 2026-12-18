"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { DOCUMENTATION_ITEMS, ELECTION_ARCHIVES } from "@/data/pemiraData";
import {
  ApiDocumentation,
  fetchPublicJson,
  mapApiDocumentations,
} from "@/lib/publicApi";
import { DocumentationItem } from "@/types/pemira";
import { CameraIcon, CloseIcon } from "@/components/ui/Icons";

const DOC_CATEGORIES: Array<"Semua" | DocumentationItem["category"]> = [
  "Semua",
  "Sosialisasi",
  "Pendaftaran",
  "Persiapan Teknis",
  "Debat & Uji Publik",
];

export default function DokumentasiPage() {
  const [docs, setDocs] = useState<DocumentationItem[]>(DOCUMENTATION_ITEMS);
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | DocumentationItem["category"]
  >("Semua");
  const [selectedDoc, setSelectedDoc] = useState<DocumentationItem | null>(null);

  useEffect(() => {
    let active = true;
    const syncDocs = () => {
      fetchPublicJson<{ documentations: ApiDocumentation[] }>(
        "/public/documentations"
      )
        .then((res) => {
          if (active && res.documentations) {
            setDocs(mapApiDocumentations(res.documentations));
          }
        })
        .catch(() => {
          // Tetap tampilkan data awal jika API belum aktif.
        });
    };

    syncDocs();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncDocs();
    };
    window.addEventListener("focus", syncDocs);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncDocs();
    }, 5000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncDocs);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  const items = useMemo(() => {
    if (selectedCategory === "Semua") return docs;
    return docs.filter((item) => item.category === selectedCategory);
  }, [docs, selectedCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold tracking-widest text-brand-blue uppercase">
          Galeri &amp; Arsip
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Dokumentasi Kegiatan PEMIRA POLINELA
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Rekam jejak visual tahapan pelaksanaan PEMIRA serta arsip ringkas
          penyelenggaraan periode sebelumnya. Foto asli akan terhubung dari
          modul pengelolaan dokumentasi panitia.
        </p>
      </div>

      {/* Filter Kategori */}
      <div className="mt-8 flex flex-wrap gap-2">
        {DOC_CATEGORIES.map((category) => {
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

      {/* Grid Galeri */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="relative flex h-56 flex-col justify-between overflow-hidden bg-navy-900 p-6 text-white">
              <Image
                src={item.coverImageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/35 to-navy-950/20"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                  {item.category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-xs font-medium backdrop-blur-xs">
                  <CameraIcon className="h-3.5 w-3.5" />
                  {item.photoCount} Foto
                </span>
              </div>
              <div className="relative z-10">
                <p className="text-xs text-slate-200">
                  {item.dateLabel} &bull; {item.location}
                </p>
                <h2 className="mt-1 text-xl font-bold leading-snug">
                  {item.title}
                </h2>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <p className="text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
              <button
                type="button"
                onClick={() => setSelectedDoc(item)}
                className="shrink-0 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-slate-100"
              >
                Lihat Album
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Arsip Kegiatan Tahun Sebelumnya */}
      <section className="mt-16 border-t border-slate-200 pt-12">
        <h2 className="text-2xl font-bold text-navy-900">
          Arsip Penyelenggaraan Sebelumnya
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Ringkasan historis partisipasi mahasiswa dalam PEMIRA Politeknik Negeri Lampung.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {ELECTION_ARCHIVES.map((archive) => (
            <div
              key={archive.year}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-brand-blue">
                  PERIODE {archive.year}
                </span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Partisipasi {archive.turnoutRate}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-navy-900">
                {archive.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {archive.summary}
              </p>
              <p className="mt-4 text-xs font-semibold text-slate-500">
                Total Pemilih Tercatat: {archive.totalVoters.toLocaleString("id-ID")} mahasiswa
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Lightbox Modal Album Dummy */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="album-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold text-brand-blue uppercase">
                  {selectedDoc.category} &bull; {selectedDoc.dateLabel}
                </p>
                <h2
                  id="album-modal-title"
                  className="mt-1 text-xl font-bold text-navy-900"
                >
                  {selectedDoc.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Lokasi: {selectedDoc.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                aria-label="Tutup galeri"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              {selectedDoc.description}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {selectedDoc.galleryImages.map((imgUrl, idx) => (
                <div
                  key={`${selectedDoc.id}-${idx}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-200"
                >
                  <Image
                    src={imgUrl}
                    alt={`${selectedDoc.title} - Foto ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 90vw, 360px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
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
