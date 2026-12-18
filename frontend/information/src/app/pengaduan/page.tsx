"use client";

import React, { useState } from "react";
import { CheckCircleIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { postPublicJson } from "@/lib/publicApi";
import { ComplaintSubmission } from "@/types/pemira";

const INITIAL_FORM: ComplaintSubmission = {
  reporterName: "",
  nim: "",
  email: "",
  category: "Verifikasi DPT",
  subject: "",
  message: "",
  isAnonymous: false,
};

export default function PengaduanPage() {
  const [form, setForm] = useState<ComplaintSubmission>(INITIAL_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!form.isAnonymous && (!form.reporterName.trim() || !form.nim.trim())) {
      setErrorMsg("Nama lengkap dan NIM wajib diisi kecuali memilih mode anonim.");
      return;
    }

    if (!form.email.trim() || !form.email.includes("@")) {
      setErrorMsg("Masukkan alamat email aktif yang valid untuk tindak lanjut panitia.");
      return;
    }

    if (form.subject.trim().length < 5 || form.message.trim().length < 15) {
      setErrorMsg(
        "Subjek minimal 5 karakter dan uraian pengaduan/aspirasi minimal 15 karakter."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await postPublicJson<{ ticket_code: string }>(
        "/public/complaints",
        {
          is_anonymous: form.isAnonymous,
          reporter_name: form.isAnonymous ? null : form.reporterName.trim(),
          nim: form.isAnonymous ? null : form.nim.trim(),
          email: form.email.trim(),
          category: form.category,
          subject: form.subject.trim(),
          message: form.message.trim(),
        }
      );
      setSubmittedTicket(res.ticket_code);
      setForm(INITIAL_FORM);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Gagal mengirim pengaduan ke server PEMIRA."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold tracking-widest text-brand-blue uppercase">
          Layanan Mahasiswa
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Pengaduan &amp; Aspirasi Mahasiswa
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Saluran resmi untuk melaporkan kendala status pemilih (DPT), masalah
          teknis, dugaan pelanggaran tata tertib, atau menyampaikan aspirasi
          pelaksanaan PEMIRA POLINELA.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {submittedTicket ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <CheckCircleIcon className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                <div>
                  <h2 className="text-xl font-bold text-emerald-950">
                    Laporan Berhasil Tercatat
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-900">
                    Terima kasih atas partisipasi Anda. Kode tiket laporan Anda
                    adalah{" "}
                    <span className="rounded bg-white px-2 py-0.5 font-mono font-bold text-navy-900">
                      {submittedTicket}
                    </span>
                    . Laporan Anda telah masuk ke sistem panitia dan admin untuk
                    ditindaklanjuti.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedTicket(null)}
                    className="mt-5 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
                  >
                    Kirim Pengaduan / Aspirasi Lain
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
              noValidate
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-navy-900">
                  Formulir Pengaduan &amp; Aspirasi
                </h2>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isAnonymous}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isAnonymous: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                  />
                  <span>Kirim sebagai Anonim</span>
                </label>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              <div className="mt-6 space-y-5">
                {!form.isAnonymous && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reporterName"
                        className="block text-xs font-semibold text-slate-700 uppercase"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="reporterName"
                        type="text"
                        value={form.reporterName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            reporterName: e.target.value,
                          }))
                        }
                        placeholder="Contoh: Andi Wijaya"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="nim"
                        className="block text-xs font-semibold text-slate-700 uppercase"
                      >
                        NIM Mahasiswa
                      </label>
                      <input
                        id="nim"
                        type="text"
                        value={form.nim}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, nim: e.target.value }))
                        }
                        placeholder="Contoh: 24753001"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold text-slate-700 uppercase"
                    >
                      Email Aktif / Kampus
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="nama@student.polinela.ac.id"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="category"
                      className="block text-xs font-semibold text-slate-700 uppercase"
                    >
                      Kategori Laporan
                    </label>
                    <select
                      id="category"
                      value={form.category}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          category: e.target.value as ComplaintSubmission["category"],
                        }))
                      }
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                    >
                      <option value="Verifikasi DPT">Verifikasi DPT</option>
                      <option value="Teknis Voting">Teknis Voting</option>
                      <option value="Pelanggaran Kampanye">Pelanggaran Kampanye</option>
                      <option value="Aspirasi Umum">Aspirasi Umum</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="block text-xs font-semibold text-slate-700 uppercase"
                  >
                    Subjek
                  </label>
                  <input
                    id="subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subject: e.target.value }))
                    }
                    placeholder="Ringkasan singkat kendala atau aspirasi"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-xs font-semibold text-slate-700 uppercase"
                  >
                    Uraian Lengkap
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    value={form.message}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="Jelaskan kronologi, waktu kejadian, atau masukan Anda secara jelas..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? "Mengirim..." : "Kirim Pengaduan / Aspirasi"}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2.5 text-navy-900">
              <ShieldCheckIcon className="h-5 w-5 text-brand-blue" />
              <h2 className="text-base font-bold">Ketentuan Penanganan Laporan</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li>
                1. Setiap laporan dicatat ke sistem panitia dan ditindaklanjuti
                berdasarkan prioritas tahapan.
              </li>
              <li>
                2. Laporan terkait ketidaksesuaian DPT akan diverifikasi bersama
                data kemahasiswaan resmi.
              </li>
              <li>
                3. Identitas pelapor yang memilih mode pengaduan sensitif dijaga
                kerahasiaannya oleh panitia berwenang.
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
            <p className="font-bold text-navy-900">Validasi &amp; Keamanan</p>
            <p className="mt-2 leading-relaxed">
              Setiap formulir yang dikirim divalidasi ulang oleh server backend
              Laravel API dengan pembatasan frekuensi pengiriman (rate limiting)
              dan pencatatan tiket resmi.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
