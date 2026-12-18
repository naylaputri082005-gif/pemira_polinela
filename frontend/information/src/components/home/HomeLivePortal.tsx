"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CountdownBanner } from "@/components/home/CountdownBanner";
import { ScheduleTimeline } from "@/components/home/ScheduleTimeline";
import { VotingFlowSection } from "@/components/home/VotingFlowSection";
import { CandidatePreview } from "@/components/home/CandidatePreview";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  ArrowRightIcon,
  CameraIcon,
  LockIcon,
  MegaphoneIcon,
} from "@/components/ui/Icons";
import {
  ANNOUNCEMENTS,
  CANDIDATE_PAIRS_PREVIEW,
  COUNTDOWN_CONFIG,
  DEPARTMENT_CANDIDATE_GROUPS,
  DOCUMENTATION_ITEMS,
  ELECTION_META,
  ELECTION_STAGES,
} from "@/data/pemiraData";
import {
  ApiOverviewResponse,
  fetchPublicJson,
  mapApiAnnouncements,
  mapApiCandidates,
  mapApiCountdown,
  mapApiDocumentations,
  mapApiStages,
} from "@/lib/publicApi";
import {
  AnnouncementItem,
  CandidatePairSummary,
  CountdownConfig,
  DepartmentCandidateGroup,
  DocumentationItem,
  ElectionStage,
} from "@/types/pemira";

export function HomeLivePortal() {
  const [periodLabel, setPeriodLabel] = useState(ELECTION_META.periodLabel);
  const [themeTitle, setThemeTitle] = useState(ELECTION_META.themeTitle);
  const [countdown, setCountdown] = useState<CountdownConfig>(COUNTDOWN_CONFIG);
  const [stages, setStages] = useState<ElectionStage[]>(ELECTION_STAGES);
  const [bemCandidates, setBemCandidates] = useState<CandidatePairSummary[]>(
    CANDIDATE_PAIRS_PREVIEW
  );
  const [departmentGroups, setDepartmentGroups] = useState<
    DepartmentCandidateGroup[]
  >(DEPARTMENT_CANDIDATE_GROUPS);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    ANNOUNCEMENTS.slice(0, 3)
  );
  const [documentations, setDocumentations] = useState<DocumentationItem[]>(
    DOCUMENTATION_ITEMS.slice(0, 3)
  );
  const [isResultsPublished, setIsResultsPublished] = useState(false);

  useEffect(() => {
    let active = true;

    const syncOverview = () => {
      fetchPublicJson<ApiOverviewResponse>("/public/overview")
        .then((res) => {
          if (!active) return;

          if (res.election) {
            setPeriodLabel(
              res.election.period_label || ELECTION_META.periodLabel
            );
            setThemeTitle(res.election.theme_title || ELECTION_META.themeTitle);
            setIsResultsPublished(Boolean(res.election.is_results_published));
          }

          if (res.countdown) {
            setCountdown(mapApiCountdown(res.countdown, COUNTDOWN_CONFIG));
          }

          if (res.stages) {
            setStages(mapApiStages(res.stages));
          }

          if (res.candidates) {
            const apiBem = res.candidates.filter((c) => c.scope === "bem");
            setBemCandidates(mapApiCandidates(apiBem));

            const apiJurusan = res.candidates.filter(
              (c) => c.scope === "jurusan"
            );
            if (apiJurusan.length > 0) {
              setDepartmentGroups(
                DEPARTMENT_CANDIDATE_GROUPS.map((group) => {
                  const matched = apiJurusan.filter(
                    (c) =>
                      c.department_name?.toLowerCase() ===
                      group.departmentName.toLowerCase()
                  );
                  return { ...group, candidates: mapApiCandidates(matched) };
                })
              );
            }
          }

          if (res.announcements) {
            setAnnouncements(mapApiAnnouncements(res.announcements).slice(0, 3));
          }

          if (res.documentations) {
            setDocumentations(
              mapApiDocumentations(res.documentations).slice(0, 3)
            );
          }
        })
        .catch(() => {
          // Tetap tampilkan data awal apabila server API belum dijalankan.
        });
    };

    syncOverview();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncOverview();
    };
    window.addEventListener("focus", syncOverview);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") syncOverview();
    }, 5000);

    return () => {
      active = false;
      window.removeEventListener("focus", syncOverview);
      document.removeEventListener("visibilitychange", handleVisibility);
      clearInterval(interval);
    };
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 py-14 text-white sm:py-20">
        <Image
          src="/images/hero-campus.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="pointer-events-none object-cover object-center opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-navy-950/75 via-navy-900/60 to-navy-800/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #3b82f6 0%, transparent 45%), radial-gradient(circle at 80% 10%, #d99b26 0%, transparent 35%)",
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
                <span>{periodLabel}</span>
                <span className="h-1 w-1 rounded-full bg-amber-300" />
                <span>Portal Informasi Resmi</span>
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.15]">
                {themeTitle}
              </h1>

              <div className="mt-8">
                <a
                  href={ELECTION_META.votingGuideDriveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-brand-gold px-5 py-3 text-sm font-bold text-navy-950 shadow-sm transition-colors hover:bg-amber-400"
                >
                  <span>Panduan Voting (Google Drive)</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CountdownBanner config={countdown} />
            </div>
          </div>
        </div>
      </section>

      {/* Kotak Status Hasil Pemilihan Resmi di bawah Hero */}
      <section className="pt-10 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/90 p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
            {/* Ornamen Garis Segel Diagonal */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <pattern
                  id="results-diagonal"
                  width="28"
                  height="28"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(35)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="28"
                    stroke="#D99B26"
                    strokeOpacity="0.18"
                    strokeWidth="2"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#results-diagonal)" />
              <circle
                cx="96%"
                cy="50%"
                r="110"
                fill="none"
                stroke="#B45309"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            </svg>

            <div className="relative z-10 flex items-start gap-4">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-200/80 text-amber-900">
                <LockIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy-900 sm:text-xl">
                  Halaman Hasil Pemilihan Resmi
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
                  {isResultsPublished
                    ? "Hasil resmi pemilihan telah disahkan dan dipublikasikan oleh Admin KPRM POLINELA."
                    : "Sesuai ketentuan keamanan PEMIRA POLINELA, perolehan suara dan statistik resmi terkunci otomatis hingga ditetapkan oleh Admin setelah pemungutan suara selesai."}
                </p>
              </div>
            </div>

            <Link
              href="/hasil"
              className="relative z-10 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-400 bg-white px-5 py-3 text-sm font-semibold text-navy-900 shadow-xs transition-colors hover:bg-amber-100/60"
            >
              <span>
                {isResultsPublished
                  ? "Lihat Hasil Resmi"
                  : "Cek Status Publikasi Hasil"}
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Jadwal & Tahapan */}
      <ScheduleTimeline stages={stages} />

      {/* Alur Pemilihan */}
      <VotingFlowSection />

      {/* Preview Pasangan Calon */}
      <CandidatePreview
        candidates={bemCandidates}
        departmentGroups={departmentGroups}
      />

      {/* Cuplikan Pengumuman Resmi */}
      <section className="relative overflow-hidden border-t border-slate-200 bg-white py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-brand-blue/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-brand-gold/18 blur-3xl"
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <circle
            cx="94%"
            cy="14%"
            r="120"
            fill="none"
            stroke="#1E5AA8"
            strokeOpacity="0.18"
            strokeWidth="2"
          />
          <circle
            cx="94%"
            cy="14%"
            r="190"
            fill="none"
            stroke="#1E5AA8"
            strokeOpacity="0.13"
            strokeWidth="2"
            strokeDasharray="7 7"
          />
          <circle
            cx="94%"
            cy="14%"
            r="260"
            fill="none"
            stroke="#D99B26"
            strokeOpacity="0.18"
            strokeWidth="1.8"
          />
          <line
            x1="0"
            y1="88%"
            x2="38%"
            y2="88%"
            stroke="#D99B26"
            strokeOpacity="0.22"
            strokeWidth="2"
          />
        </svg>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Pengumuman Resmi"
            title="Informasi & Berita Terkini"
            description="Siaran resmi dari Komisi Pemilihan Raya Mahasiswa (KPRM) POLINELA terkait tahapan, DPT, dan ketentuan teknis."
            action={
              <Link
                href="/pengumuman"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50"
              >
                <span>Semua Pengumuman</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            }
          />

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 transition-shadow hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-brand-blue">
                      <MegaphoneIcon className="h-3.5 w-3.5" />
                      {item.category}
                    </span>
                    <span className="text-slate-500">{item.publishedAt}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold leading-snug text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>
                <div className="mt-5 border-t border-slate-200/80 pt-3">
                  <Link
                    href={`/pengumuman?highlight=${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:text-navy-900"
                  >
                    <span>Baca selengkapnya</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dokumentasi Kegiatan */}
      <section className="relative overflow-hidden border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-12 h-72 w-72 rounded-full bg-navy-900/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-12 h-72 w-72 rounded-full bg-brand-blue/14 blur-3xl"
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <pattern
              id="docs-diagonal"
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-30)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="36"
                stroke="#0B2545"
                strokeOpacity="0.08"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#docs-diagonal)" />
          <circle
            cx="8%"
            cy="82%"
            r="115"
            fill="none"
            stroke="#1E5AA8"
            strokeOpacity="0.2"
            strokeWidth="2"
          />
          <circle
            cx="8%"
            cy="82%"
            r="72"
            fill="none"
            stroke="#D99B26"
            strokeOpacity="0.26"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 left-6 h-12 w-12 rounded-tl-xl border-t-3 border-l-3 border-brand-blue/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 right-6 h-12 w-12 rounded-tr-xl border-t-3 border-r-3 border-navy-900/25"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Dokumentasi Kegiatan
            </h2>
            <Link
              href="/dokumentasi"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-50 sm:self-auto"
            >
              <span>Buka Galeri Lengkap</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {documentations.map((doc) => (
              <div
                key={doc.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="relative flex h-44 items-end justify-between overflow-hidden bg-navy-900 p-4 text-white">
                  <Image
                    src={doc.coverImageUrl}
                    alt={doc.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/20 to-transparent"
                  />
                  <span className="relative z-10 rounded-md bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur-xs">
                    {doc.category}
                  </span>
                  <span className="relative z-10 inline-flex items-center gap-1 text-xs font-medium text-slate-100">
                    <CameraIcon className="h-4 w-4" />
                    {doc.photoCount} Foto
                  </span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500">
                    {doc.dateLabel} &bull; {doc.location}
                  </p>
                  <h3 className="mt-1.5 text-base font-bold text-navy-900">
                    {doc.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                    {doc.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
