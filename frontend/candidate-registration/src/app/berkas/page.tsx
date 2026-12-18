"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CandidateShell } from "@/components/CandidateShell";
import { apiFetchBlob, apiRequest } from "@/lib/apiClient";
import { CandidatePairDetail, DocumentType } from "@/types/candidate";

const DOCUMENT_LABELS: Record<DocumentType, string> = {
  ktm_ketua: "Kartu Tanda Mahasiswa (KTM) Ketua",
  ktm_wakil: "Kartu Tanda Mahasiswa (KTM) Wakil Ketua",
  transkrip: "Transkrip Nilai Akademik Terakhir",
  surat_pernyataan: "Surat Pernyataan Kesediaan & Pakta Integritas",
  visi_misi_pdf: "Dokumen Visi, Misi & Program Kerja (PDF)",
};

export default function CandidateDocumentsPage() {
  const [pair, setPair] = useState<CandidatePairDetail | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [docType, setDocType] = useState<DocumentType>("ktm_ketua");
  const [selectedDocFile, setSelectedDocFile] = useState<File | null>(null);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const loadPhotoPreview = useCallback(async () => {
    try {
      const blob = await apiFetchBlob("/candidate/photo");
      const objectUrl = URL.createObjectURL(blob);
      setPhotoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
    } catch {
      setPhotoPreviewUrl(null);
    }
  }, []);

  const reloadProfile = useCallback(async () => {
    const res = await apiRequest<{ candidate_pair: CandidatePairDetail }>(
      "/candidate/profile"
    );
    setPair(res.candidate_pair);
    if (res.candidate_pair.photo_path) {
      await loadPhotoPreview();
    }
  }, [loadPhotoPreview]);

  useEffect(() => {
    let active = true;
    apiRequest<{ candidate_pair: CandidatePairDetail }>("/candidate/profile")
      .then((res) => {
        if (!active) return;
        setPair(res.candidate_pair);
        if (res.candidate_pair.photo_path) {
          void loadPhotoPreview();
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat berkas kandidat."
          );
        }
      });

    return () => {
      active = false;
    };
  }, [loadPhotoPreview]);

  const editable =
    pair &&
    (pair.registration_status === "draft" ||
      pair.registration_status === "revision_required");

  const handlePhotoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPhotoFile) return;

    if (selectedPhotoFile.size > 2 * 1024 * 1024) {
      setError("Ukuran foto maksimal 2 MB.");
      return;
    }

    setError(null);
    setMessage(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("photo", selectedPhotoFile);

      const res = await apiRequest<{ message: string }>("/candidate/photo", {
        method: "POST",
        body: formData,
      });
      setMessage(res.message);
      setSelectedPhotoFile(null);
      await reloadProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleDocUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDocFile) return;

    if (selectedDocFile.size > 5 * 1024 * 1024) {
      setError("Ukuran dokumen maksimal 5 MB.");
      return;
    }

    setError(null);
    setMessage(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("document_type", docType);
      formData.append("file", selectedDocFile);

      const res = await apiRequest<{ message: string }>(
        "/candidate/documents",
        {
          method: "POST",
          body: formData,
        }
      );
      setMessage(res.message);
      setSelectedDocFile(null);
      await reloadProfile();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah dokumen."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (docId: number, filename: string) => {
    try {
      const blob = await apiFetchBlob(`/candidate/documents/${docId}/download`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunduh dokumen.");
    }
  };

  return (
    <CandidateShell
      title="Upload Foto & Dokumen Persyaratan"
      subtitle="Dokumen disimpan di penyimpanan privat server dan hanya dapat diakses oleh kandidat pemilik serta panitia verifikasi."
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
        {/* Foto Pasangan Calon */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-navy-900">
            Foto Resmi Pasangan Calon
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Format JPG, PNG, atau WEBP. Maksimal 2 MB.
          </p>

          <div className="mt-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {photoPreviewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoPreviewUrl}
                alt="Foto pasangan calon"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-medium text-slate-500">
                Belum ada foto diunggah
              </span>
            )}
          </div>

          {editable && (
            <form onSubmit={handlePhotoUpload} className="mt-4 space-y-3">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) =>
                  setSelectedPhotoFile(e.target.files?.[0] ?? null)
                }
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:font-semibold file:text-white"
              />
              <button
                type="submit"
                disabled={!selectedPhotoFile || uploading}
                className="w-full rounded-xl bg-brand-blue px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                {uploading ? "Mengunggah..." : "Unggah Foto Pasangan"}
              </button>
            </form>
          )}
        </section>

        {/* Dokumen Persyaratan */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">
            Dokumen Persyaratan Pendaftaran
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Format PDF, JPG, atau PNG. Maksimal 5 MB per berkas.
          </p>

          {editable && (
            <form
              onSubmit={handleDocUpload}
              className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as DocumentType)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900"
              >
                {(Object.keys(DOCUMENT_LABELS) as DocumentType[]).map((key) => (
                  <option key={key} value={key}>
                    {DOCUMENT_LABELS[key]}
                  </option>
                ))}
              </select>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  setSelectedDocFile(e.target.files?.[0] ?? null)
                }
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:font-semibold file:text-white"
              />

              <button
                type="submit"
                disabled={!selectedDocFile || uploading}
                className="rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-50"
              >
                {uploading ? "Mengunggah..." : "Unggah Dokumen"}
              </button>
            </form>
          )}

          <div className="mt-6 space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Berkas Terunggah ({pair?.documents?.length ?? 0})
            </h3>
            {!pair?.documents?.length ? (
              <p className="text-sm text-slate-500">
                Belum ada dokumen persyaratan yang diunggah.
              </p>
            ) : (
              pair.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <p className="text-xs font-bold text-brand-blue">
                      {DOCUMENT_LABELS[doc.document_type] ?? doc.document_type}
                    </p>
                    <p className="text-sm font-semibold text-navy-900">
                      {doc.original_filename}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {(doc.file_size / 1024).toFixed(1)} KB &bull; Status:{" "}
                      {doc.review_status}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleDownload(doc.id, doc.original_filename)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                  >
                    Unduh
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </CandidateShell>
  );
}
