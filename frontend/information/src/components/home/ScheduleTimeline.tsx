import React from "react";
import { ElectionStage, StageStatus } from "@/types/pemira";

const STATUS_BADGE: Record<StageStatus, { label: string; classes: string }> = {
  completed: {
    label: "Selesai",
    classes: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  active: {
    label: "Sedang Berlangsung",
    classes: "bg-white text-brand-blue ring-white/60",
  },
  upcoming: {
    label: "Akan Datang",
    classes: "bg-slate-100 text-slate-600 ring-slate-200",
  },
};

export function ScheduleTimeline({ stages }: { stages: ElectionStage[] }) {
  return (
    <section
      id="jadwal"
      className="relative overflow-hidden py-16 sm:py-20"
    >
      {/* Ornamen Latar Belakang: Grid Koordinat & Pita Linimasa */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-brand-blue/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-sky-300/20 blur-3xl"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <pattern
            id="schedule-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="#1E5AA8"
              strokeOpacity="0.1"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#schedule-grid)" />
        <path
          d="M -40 260 Q 320 120 680 220 T 1360 150"
          fill="none"
          stroke="#1E5AA8"
          strokeOpacity="0.18"
          strokeWidth="2.5"
          strokeDasharray="8 8"
        />
        <path
          d="M -40 310 Q 360 170 720 270 T 1360 200"
          fill="none"
          stroke="#D99B26"
          strokeOpacity="0.22"
          strokeWidth="2"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Waktu Pelaksanaan
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {stages.map((stage) => {
            const badge = STATUS_BADGE[stage.status];
            const isActive = stage.status === "active";
            return (
              <article
                key={stage.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-shadow ${
                  isActive
                    ? "border-brand-blue bg-brand-blue text-white shadow-lg shadow-brand-blue/20"
                    : "border-slate-200 bg-white/95 text-navy-900 shadow-xs backdrop-blur-xs"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold whitespace-nowrap ${
                        isActive ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      TAHAP {String(stage.order).padStart(2, "0")}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ${badge.classes}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <h3
                    className={`mt-3 text-base font-bold ${
                      isActive ? "text-white" : "text-navy-900"
                    }`}
                  >
                    {stage.title}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs font-semibold ${
                      isActive ? "text-blue-100" : "text-brand-blue"
                    }`}
                  >
                    {stage.periodLabel}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
