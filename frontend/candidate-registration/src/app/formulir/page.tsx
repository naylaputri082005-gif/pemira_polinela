"use client";

import React, { useEffect, useState } from "react";
import { CandidateShell } from "@/components/CandidateShell";
import { apiRequest } from "@/lib/apiClient";
import { CandidatePairDetail } from "@/types/candidate";

export default function CandidateFormPage() {
  const [pair, setPair] = useState<CandidatePairDetail | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    pair_name: "",
    president_name: "",
    president_nim: "",
    president_batch: "",
    president_program: "",
    president_department: "",
    vice_president_name: "",
    vice_president_nim: "",
    vice_president_batch: "",
    vice_president_program: "",
    vice_president_department: "",
    vision: "",
    missionsText: "",
    workProgramsText: "",
  });

  useEffect(() => {
    let active = true;
    apiRequest<{ candidate_pair: CandidatePairDetail }>("/candidate/profile")
      .then((res) => {
        if (!active) return;
        const p = res.candidate_pair;
        setPair(p);
        setForm({
          pair_name: p.pair_name ?? "",
          president_name: p.president_name ?? "",
          president_nim: p.president_nim ?? "",
          president_batch: p.president_batch ?? "",
          president_program: p.president_program ?? "",
          president_department: p.president_department ?? "",
          vice_president_name: p.vice_president_name ?? "",
          vice_president_nim: p.vice_president_nim ?? "",
          vice_president_batch: p.vice_president_batch ?? "",
          vice_president_program: p.vice_president_program ?? "",
          vice_president_department: p.vice_president_department ?? "",
          vision: p.vision ?? "",
          missionsText: (p.missions ?? []).join("\n"),
          workProgramsText: (p.work_programs ?? []).join("\n"),
        });
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal memuat formulir."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const editable =
    pair &&
    (pair.registration_status === "draft" ||
      pair.registration_status === "revision_required");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setSaving(true);

    const missions = form.missionsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const workPrograms = form.workProgramsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      const res = await apiRequest<{
        message: string;
        candidate_pair: CandidatePairDetail;
      }>("/candidate/profile", {
        method: "PUT",
        body: JSON.stringify({
          pair_name: form.pair_name || null,
          president_name: form.president_name,
          president_nim: form.president_nim,
          president_batch: form.president_batch,
          president_program: form.president_program,
          president_department: form.president_department,
          vice_president_name: form.vice_president_name,
          vice_president_nim: form.vice_president_nim,
          vice_president_batch: form.vice_president_batch,
          vice_president_program: form.vice_president_program,
          vice_president_department: form.vice_president_department,
          vision: form.vision,
          missions,
          work_programs: workPrograms,
        }),
      });
      setPair(res.candidate_pair);
      setMessage(res.message);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan profil kandidat."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <CandidateShell
      title="Formulir Data Kandidat, Visi & Misi"
      subtitle="Isi data ketua, wakil ketua, visi, misi, dan program kerja secara lengkap."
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

      {pair && !editable && (
        <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-navy-900">
          Formulir terkunci karena status saat ini adalah{" "}
          <strong className="uppercase">{pair.registration_status}</strong>.
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Data Ketua */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-navy-900">
              Data Calon Ketua
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Nama Lengkap Ketua"
                value={form.president_name}
                onChange={(e) =>
                  setForm({ ...form, president_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  disabled={!editable}
                  placeholder="NIM Ketua"
                  value={form.president_nim}
                  onChange={(e) =>
                    setForm({ ...form, president_nim: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
                />
                <input
                  type="text"
                  required
                  disabled={!editable}
                  placeholder="Angkatan (mis. 2023)"
                  value={form.president_batch}
                  onChange={(e) =>
                    setForm({ ...form, president_batch: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
                />
              </div>
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Program Studi Ketua"
                value={form.president_program}
                onChange={(e) =>
                  setForm({ ...form, president_program: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Jurusan Ketua"
                value={form.president_department}
                onChange={(e) =>
                  setForm({ ...form, president_department: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
            </div>
          </section>

          {/* Data Wakil Ketua */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-navy-900">
              Data Calon Wakil Ketua
            </h2>
            <div className="mt-4 space-y-3 text-sm">
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Nama Lengkap Wakil Ketua"
                value={form.vice_president_name}
                onChange={(e) =>
                  setForm({ ...form, vice_president_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  disabled={!editable}
                  placeholder="NIM Wakil"
                  value={form.vice_president_nim}
                  onChange={(e) =>
                    setForm({ ...form, vice_president_nim: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
                />
                <input
                  type="text"
                  required
                  disabled={!editable}
                  placeholder="Angkatan (mis. 2024)"
                  value={form.vice_president_batch}
                  onChange={(e) =>
                    setForm({ ...form, vice_president_batch: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
                />
              </div>
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Program Studi Wakil"
                value={form.vice_president_program}
                onChange={(e) =>
                  setForm({ ...form, vice_president_program: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
              <input
                type="text"
                required
                disabled={!editable}
                placeholder="Jurusan Wakil"
                value={form.vice_president_department}
                onChange={(e) =>
                  setForm({
                    ...form,
                    vice_president_department: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
            </div>
          </section>
        </div>

        {/* Visi, Misi & Program Kerja */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-navy-900">
            Visi, Misi &amp; Program Kerja
          </h2>
          <div className="mt-4 space-y-4 text-sm">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Visi Pasangan Calon
              </label>
              <textarea
                rows={3}
                required
                disabled={!editable}
                value={form.vision}
                onChange={(e) => setForm({ ...form, vision: e.target.value })}
                placeholder="Tuliskan visi utama pasangan calon..."
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Misi (Satu poin per baris)
              </label>
              <textarea
                rows={4}
                required
                disabled={!editable}
                value={form.missionsText}
                onChange={(e) =>
                  setForm({ ...form, missionsText: e.target.value })
                }
                placeholder="Misi pertama&#10;Misi kedua"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Program Kerja Unggulan (Satu poin per baris)
              </label>
              <textarea
                rows={4}
                disabled={!editable}
                value={form.workProgramsText}
                onChange={(e) =>
                  setForm({ ...form, workProgramsText: e.target.value })
                }
                placeholder="Program kerja 1&#10;Program kerja 2"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 disabled:bg-slate-100"
              />
            </div>
          </div>

          {editable && (
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Data Formulir"}
              </button>
            </div>
          )}
        </section>
      </form>
    </CandidateShell>
  );
}
