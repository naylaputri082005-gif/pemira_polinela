"use client";

import React, { useState } from "react";
import {
  CandidatePairCard,
  CandidateProfileModal,
} from "@/components/home/CandidateCards";
import {
  CandidatePairSummary,
  DepartmentCandidateGroup,
} from "@/types/pemira";

interface FolderTheme {
  bgClass: string;
  textClass: string;
  codeClass: string;
  tabLeft: string;
}

const FOLDER_THEMES: FolderTheme[] = [
  {
    bgClass: "bg-navy-900",
    textClass: "text-white",
    codeClass: "text-slate-300",
    tabLeft: "4%",
  },
  {
    bgClass: "bg-[#9DB7D0]",
    textClass: "text-navy-950",
    codeClass: "text-navy-900/75",
    tabLeft: "44%",
  },
  {
    bgClass: "bg-brand-blue",
    textClass: "text-white",
    codeClass: "text-blue-100",
    tabLeft: "22%",
  },
  {
    bgClass: "bg-[#EFE7D4]",
    textClass: "text-navy-950",
    codeClass: "text-navy-900/70",
    tabLeft: "56%",
  },
  {
    bgClass: "bg-navy-800",
    textClass: "text-white",
    codeClass: "text-slate-300",
    tabLeft: "10%",
  },
  {
    bgClass: "bg-[#B8CEE2]",
    textClass: "text-navy-950",
    codeClass: "text-navy-900/75",
    tabLeft: "48%",
  },
  {
    bgClass: "bg-[#2563EB]",
    textClass: "text-white",
    codeClass: "text-blue-100",
    tabLeft: "28%",
  },
  {
    bgClass: "bg-navy-950",
    textClass: "text-white",
    codeClass: "text-amber-300/90",
    tabLeft: "54%",
  },
];

export function CandidatePreview({
  candidates,
  departmentGroups,
}: {
  candidates: CandidatePairSummary[];
  departmentGroups: DepartmentCandidateGroup[];
}) {
  const [selectedPair, setSelectedPair] =
    useState<CandidatePairSummary | null>(null);
  const [activeDepartmentId, setActiveDepartmentId] = useState<string | null>(
    null
  );

  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      {/* Ornamen Latar Belakang Bagian Calon Kandidat: Faset Diagonal & Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-24 h-80 w-80 rounded-full bg-brand-blue/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-24 h-80 w-80 rounded-full bg-brand-gold/15 blur-3xl"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] w-full"
        preserveAspectRatio="none"
        viewBox="0 0 1200 560"
      >
        <polygon
          points="0,0 420,0 180,560 0,560"
          fill="#1E5AA8"
          fillOpacity="0.06"
        />
        <polygon
          points="860,0 1200,0 1200,420 1020,560"
          fill="#D99B26"
          fillOpacity="0.07"
        />
        <line
          x1="420"
          y1="0"
          x2="180"
          y2="560"
          stroke="#1E5AA8"
          strokeOpacity="0.18"
          strokeWidth="2"
        />
        <line
          x1="860"
          y1="0"
          x2="1020"
          y2="560"
          stroke="#0B2545"
          strokeOpacity="0.14"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
          Calon Kandidat
        </h2>

        {candidates.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-xs">
            Belum ada pasangan calon BEM yang disahkan oleh Admin KPRM POLINELA.
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {candidates.map((pair) => (
              <CandidatePairCard
                key={pair.id}
                pair={pair}
                onSelect={setSelectedPair}
              />
            ))}
          </div>
        )}

        {/* Bagian Calon Kandidat per Jurusan (Gaya Folder / Archive Tabs) */}
        {departmentGroups.length > 0 && (
          <div className="relative mt-16 overflow-hidden rounded-3xl border border-slate-200/90 bg-gradient-to-b from-[#F5F2EA] via-[#F3EFE6] to-slate-100 pt-10 shadow-sm sm:pt-14">
            {/* Tekstur Garis Halus Ala Kertas Arsip */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <pattern
                  id="jurusan-linen-grid"
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 12 0 L 0 0 0 12"
                    fill="none"
                    stroke="#0B2545"
                    strokeOpacity="0.05"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#jurusan-linen-grid)" />
            </svg>

            <div className="relative z-10 px-4 pb-8 text-center sm:px-8 sm:pb-10">
              <h3 className="text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl">
                Calon Kandidat Jurusan
              </h3>
              <p className="mt-1.5 font-mono text-xs font-semibold tracking-widest text-slate-600 uppercase">
                PEMIRA POLINELA 2026
              </p>
            </div>

            {/* Tumpukan Tab Folder Jurusan */}
            <div className="relative z-10">
              {departmentGroups.map((group, idx) => {
                const theme = FOLDER_THEMES[idx % FOLDER_THEMES.length];
                const isActive = group.id === activeDepartmentId;
                const isLast = idx === departmentGroups.length - 1;
                const codeLabel = `JURUSAN ${String(idx + 1).padStart(2, "0")}`;

                const activeBg = isActive
                  ? "bg-white text-navy-950"
                  : `${theme.bgClass} ${theme.textClass} group-hover:bg-white group-hover:text-navy-950`;
                const activeCode = isActive
                  ? "text-brand-blue"
                  : `${theme.codeClass} group-hover:text-brand-blue`;

                return (
                  <div
                    key={group.id}
                    className={`relative ${idx > 0 ? "-mt-9" : ""}`}
                    style={{ zIndex: idx + 1 }}
                  >
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() =>
                        setActiveDepartmentId((prev) =>
                          prev === group.id ? null : group.id
                        )
                      }
                      className="group block w-full text-left drop-shadow-[0_-4px_10px_rgba(11,37,69,0.16)] transition-transform duration-200 hover:-translate-y-0.5 focus:outline-none"
                    >
                      {/* Lidah Tab Trapesium */}
                      <div className="px-3 sm:px-0">
                        <div
                          style={
                            {
                              "--tab-left": theme.tabLeft,
                              clipPath:
                                "polygon(14px 0%, calc(100% - 14px) 0%, 100% 100%, 0% 100%)",
                            } as React.CSSProperties
                          }
                          className={`inline-flex h-9 max-w-full items-center justify-center px-9 text-center text-xs font-bold tracking-wider uppercase transition-colors duration-200 sm:ml-[var(--tab-left)] sm:min-w-[260px] sm:px-11 sm:text-sm ${activeBg}`}
                        >
                          <span className="truncate">{group.departmentName}</span>
                        </div>
                      </div>

                      {/* Badan Pita Horizontal Folder */}
                      <div
                        className={`-mt-[1px] flex items-center justify-between px-5 transition-colors duration-200 sm:px-8 ${
                          isLast && !isActive ? "py-6 sm:py-8" : "pt-3 pb-11"
                        } ${activeBg}`}
                      >
                        <span
                          className={`font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors duration-200 ${activeCode}`}
                        >
                          {codeLabel}
                        </span>
                        <span
                          className={`text-xs font-semibold transition-colors duration-200 ${activeCode}`}
                        >
                          {isActive ? "Tutup Pasangan Calon" : "Klik untuk lihat kandidat"}
                        </span>
                      </div>
                    </button>

                    {/* Isi Folder saat Jurusan Diklik */}
                    {isActive && (
                      <div
                        className={`border-t border-slate-200 bg-white px-5 pt-8 shadow-inner sm:px-8 ${
                          isLast ? "pb-10" : "pb-14"
                        }`}
                      >
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-lg font-bold text-navy-900 sm:text-xl">
                            Jurusan {group.departmentName}
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveDepartmentId(null)}
                            className="rounded-full border border-slate-300 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-navy-900"
                          >
                            Tutup
                          </button>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-2">
                          {group.candidates.map((pair) => (
                            <CandidatePairCard
                              key={pair.id}
                              pair={pair}
                              onSelect={setSelectedPair}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <CandidateProfileModal
        pair={selectedPair}
        onClose={() => setSelectedPair(null)}
      />
    </section>
  );
}
