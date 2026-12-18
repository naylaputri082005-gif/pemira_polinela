"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CommitteeShell } from "@/components/CommitteeShell";
import { apiRequest } from "@/lib/apiClient";
import { DocumentationRecord } from "@/types/committee";

export default function CommitteeDocumentationsPage() {
  const [items, setItems] = useState<DocumentationRecord[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Sosialisasi");
  const [dateLabel, setDateLabel] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [photoCount, setPhotoCount] = useState("5");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDocs = useCallback(async () => {
    const res = await apiRequest<{ documentations: DocumentationRecord[] }>(
      "/committee/documentations"
    );
    setItems(res.documentations);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<{ documentations: DocumentationRecord[] }>(
      "/committee/documentations"
    )
      .then((res) => {
        if (active) setItems(res.documentations);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar dokumentasi."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const res = await apiRequest<{ message: string }>(
        "/committee/documentations",
        {
          method: "POST",
          body: JSON.stringify({
            title,
            category,
            date_label: dateLabel,
            location,
            description,
            photo_count: Number(photoCount) || 0,
            is_published: true,
          }),
        }
      );
      setMessage(res.message);
      setTitle("");
      setDateLabel("");
      setLocation("");
      setDescription("");
      await loadDocs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menambah dokumentasi."
      );
    }
  };

  return (
    <CommitteeShell
      title="Pengelolaan Dokumentasi Kegiatan"
      subtitle="Catat arsip kegiatan PEMIRA yang tampil pada portal informasi."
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
          onSubmit={handleCreate}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-navy-900">
            Tambah Dokumentasi Kegiatan
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <input
              type="text"
              required
              placeholder="Judul Kegiatan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            >
              <option value="Sosialisasi">Sosialisasi</option>
              <option value="Pendaftaran">Pendaftaran</option>
              <option value="Persiapan Teknis">Persiapan Teknis</option>
              <option value="Debat & Uji Publik">Debat &amp; Uji Publik</option>
            </select>
            <input
              type="text"
              required
              placeholder="Tanggal (mis. 18 Desember 2026)"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              placeholder="Lokasi Kegiatan"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="number"
              min={0}
              placeholder="Jumlah Foto"
              value={photoCount}
              onChange={(e) => setPhotoCount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <textarea
              rows={3}
              required
              placeholder="Deskripsi singkat kegiatan"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-bold text-white hover:bg-navy-800"
            >
              Simpan Dokumentasi
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-brand-blue/10 px-2.5 py-0.5 font-semibold text-brand-blue">
                  {item.category}
                </span>
                <span className="text-slate-500">{item.photo_count} Foto</span>
              </div>
              <h3 className="mt-2 text-base font-bold text-navy-900">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {item.date_label} &bull; {item.location}
              </p>
              <p className="mt-2 text-sm text-slate-600">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </CommitteeShell>
  );
}
