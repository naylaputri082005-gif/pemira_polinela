"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiRequest } from "@/lib/apiClient";
import { ElectionConfig, ElectionStageRecord } from "@/types/admin";

function toDatetimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

export default function ScheduleManagementPage() {
  const [stages, setStages] = useState<ElectionStageRecord[]>([]);
  const [stagePeriods, setStagePeriods] = useState<Record<number, string>>({});
  const [periodLabel, setPeriodLabel] = useState("");
  const [themeTitle, setThemeTitle] = useState("");
  const [isVotingOpen, setIsVotingOpen] = useState(false);
  const [isVotingCurrentlyOpen, setIsVotingCurrentlyOpen] = useState(false);
  const [votingStart, setVotingStart] = useState("");
  const [votingEnd, setVotingEnd] = useState("");
  const [announcementAt, setAnnouncementAt] = useState("");
  const [officialNote, setOfficialNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyLoaded = (
    dash: { election: ElectionConfig | null },
    stageRes: { stages: ElectionStageRecord[] }
  ) => {
    setStages(stageRes.stages);
    const periods: Record<number, string> = {};
    for (const s of stageRes.stages) {
      periods[s.id] = s.period_label;
    }
    setStagePeriods(periods);
    if (dash.election) {
      setPeriodLabel(dash.election.period_label ?? "");
      setThemeTitle(dash.election.theme_title ?? "");
      setIsVotingOpen(dash.election.is_voting_open);
      setIsVotingCurrentlyOpen(
        Boolean(
          dash.election.is_voting_currently_open ??
            dash.election.is_voting_open
        )
      );
      setVotingStart(toDatetimeLocal(dash.election.voting_start_at));
      setVotingEnd(toDatetimeLocal(dash.election.voting_end_at));
      setAnnouncementAt(
        toDatetimeLocal(dash.election.scheduled_announcement_at)
      );
      setOfficialNote(dash.election.official_note ?? "");
    }
  };

  const loadData = useCallback(async () => {
    try {
      const [dash, stageRes] = await Promise.all([
        apiRequest<{ election: ElectionConfig | null }>("/admin/dashboard"),
        apiRequest<{ stages: ElectionStageRecord[] }>("/admin/stages"),
      ]);
      applyLoaded(dash, stageRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat jadwal.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ election: ElectionConfig | null }>("/admin/dashboard"),
      apiRequest<{ stages: ElectionStageRecord[] }>("/admin/stages"),
    ])
      .then(([dash, stageRes]) => {
        if (active) applyLoaded(dash, stageRes);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat jadwal.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleVotingSwitch = (checked: boolean) => {
    setIsVotingOpen(checked);
    if (checked) {
      const now = new Date();
      const startMs = votingStart ? new Date(votingStart).getTime() : NaN;
      if (!votingStart || Number.isNaN(startMs) || startMs > now.getTime()) {
        setVotingStart(toDatetimeLocal(now.toISOString()));
      }
      const endMs = votingEnd ? new Date(votingEnd).getTime() : NaN;
      if (!votingEnd || Number.isNaN(endMs) || endMs <= now.getTime()) {
        const eightHoursLater = new Date(now.getTime() + 8 * 3600 * 1000);
        setVotingEnd(toDatetimeLocal(eightHoursLater.toISOString()));
      }
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        "/admin/election-settings",
        {
          method: "PATCH",
          body: JSON.stringify({
            ...(periodLabel.trim() ? { period_label: periodLabel.trim() } : {}),
            ...(themeTitle.trim() ? { theme_title: themeTitle.trim() } : {}),
            is_voting_open: isVotingOpen,
            voting_start_at: votingStart ? new Date(votingStart).toISOString() : null,
            voting_end_at: votingEnd ? new Date(votingEnd).toISOString() : null,
            scheduled_announcement_at: announcementAt
              ? new Date(announcementAt).toISOString()
              : null,
            official_note: officialNote || null,
          }),
        }
      );
      setMessage(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan pengaturan.");
    }
  };

  const quickToggleVoting = async (openNow: boolean) => {
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        "/admin/election-settings",
        {
          method: "PATCH",
          body: JSON.stringify(
            openNow
              ? { force_open_now: true, is_voting_open: true }
              : { is_voting_open: false }
          ),
        }
      );
      setMessage(
        openNow
          ? "E-Voting resmi DIBUKA sekarang dan langsung sinkron ke seluruh portal."
          : res.message
      );
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengubah status voting."
      );
    }
  };

  const updateStage = async (
    stageId: number,
    payload: Partial<Pick<ElectionStageRecord, "status" | "period_label">>
  ) => {
    setMessage(null);
    setError(null);
    try {
      const res = await apiRequest<{ message: string }>(
        `/admin/stages/${stageId}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        }
      );
      setMessage(res.message);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui tahap.");
    }
  };

  return (
    <AdminShell
      title="Manajemen Jadwal, Countdown & Masa Voting"
      subtitle="Setiap perubahan jadwal dan saklar pemungutan suara tercatat otomatis dalam audit log."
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
          onSubmit={saveSettings}
          className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <h2 className="text-base font-bold text-navy-900">
            Pengaturan Masa Voting &amp; Countdown
          </h2>
          <div className="mt-4 space-y-4 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div>
                <span className="text-slate-500">Status Efektif di Portal E-Voting: </span>
                <span
                  className={`font-bold ${
                    isVotingCurrentlyOpen
                      ? "text-emerald-700"
                      : isVotingOpen
                        ? "text-amber-700"
                        : "text-slate-700"
                  }`}
                >
                  {isVotingCurrentlyOpen
                    ? "DIBUKA (Aktif Sekarang)"
                    : isVotingOpen
                      ? "MENUNGGU RENTANG WAKTU MULAI"
                      : "DITUTUP"}
                </span>
              </div>

              {isVotingOpen && !isVotingCurrentlyOpen && (
                <p className="mt-1.5 text-amber-800">
                  Saklar voting aktif, tetapi Waktu Mulai Voting masih di masa
                  depan atau Waktu Penutupan sudah terlewati sehingga portal
                  E-Voting masih terkunci.
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {!isVotingCurrentlyOpen ? (
                  <button
                    type="button"
                    onClick={() => void quickToggleVoting(true)}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    Buka E-Voting Sekarang Juga
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void quickToggleVoting(false)}
                    className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                  >
                    Tutup E-Voting Sekarang
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Label Periode (Header Portal Informasi)
              </label>
              <input
                type="text"
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Judul / Tema Utama PEMIRA
              </label>
              <input
                type="text"
                value={themeTitle}
                onChange={(e) => setThemeTitle(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="font-semibold text-navy-900">
                Status Pemungutan Suara Aktif
              </span>
              <input
                type="checkbox"
                checked={isVotingOpen}
                onChange={(e) => handleVotingSwitch(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-brand-blue"
              />
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Waktu Mulai Voting (Target Countdown)
              </label>
              <input
                type="datetime-local"
                value={votingStart}
                onChange={(e) => setVotingStart(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Waktu Penutupan Voting
              </label>
              <input
                type="datetime-local"
                value={votingEnd}
                onChange={(e) => setVotingEnd(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Jadwal Pengumuman Hasil Resmi
              </label>
              <input
                type="datetime-local"
                value={announcementAt}
                onChange={(e) => setAnnouncementAt(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Catatan Resmi Pengumuman
              </label>
              <textarea
                rows={3}
                value={officialNote}
                onChange={(e) => setOfficialNote(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-navy-900 px-4 py-2.5 font-semibold text-white hover:bg-navy-800"
            >
              Simpan Pengaturan Voting
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-navy-900">
            Status Tahapan PEMIRA ({stages.length})
          </h2>
          <div className="mt-4 space-y-3">
            {stages.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"
              >
                <div className="flex-1 min-w-[200px]">
                  <span className="font-mono text-xs font-bold text-brand-blue">
                    TAHAP 0{stage.order_number}
                  </span>
                  <h3 className="font-bold text-navy-900">{stage.title}</h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={stagePeriods[stage.id] ?? stage.period_label}
                      onChange={(e) =>
                        setStagePeriods((prev) => ({
                          ...prev,
                          [stage.id]: e.target.value,
                        }))
                      }
                      className="w-56 rounded-lg border border-slate-300 px-2.5 py-1 text-xs text-slate-700"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void updateStage(stage.id, {
                          period_label:
                            stagePeriods[stage.id] ?? stage.period_label,
                        })
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-navy-900 hover:bg-slate-100"
                    >
                      Simpan Tanggal
                    </button>
                  </div>
                </div>

                <select
                  value={stage.status}
                  onChange={(e) =>
                    void updateStage(stage.id, {
                      status: e.target.value as ElectionStageRecord["status"],
                    })
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900"
                >
                  <option value="completed">Selesai</option>
                  <option value="active">Sedang Berlangsung</option>
                  <option value="upcoming">Akan Datang</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
