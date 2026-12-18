import React from "react";
import {
  BallotBoxIcon,
  LoginUserIcon,
  LogoutExitIcon,
} from "@/components/ui/Icons";
import { VOTING_FLOW_STEPS } from "@/data/pemiraData";

const STEP_STYLES = [
  {
    pillBg: "bg-brand-blue",
    offsetClass: "lg:ml-0 lg:mr-8",
    Icon: LoginUserIcon,
  },
  {
    pillBg: "bg-navy-800",
    offsetClass: "lg:ml-10 lg:mr-0",
    Icon: BallotBoxIcon,
  },
  {
    pillBg: "bg-navy-900",
    offsetClass: "lg:ml-0 lg:mr-8",
    Icon: LogoutExitIcon,
  },
];

export function VotingFlowSection() {
  return (
    <section
      id="alur-voting"
      className="relative overflow-hidden border-y border-slate-200 bg-slate-50 py-16 sm:py-24"
    >
      {/* Pola garis kontur topografi & aksen geometris di latar belakang */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-brand-blue/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-navy-900/10 blur-3xl"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22]"
      >
        <path
          d="M-50 80 C 200 10, 420 170, 680 90 C 920 20, 1080 140, 1250 70"
          fill="none"
          stroke="#1E5AA8"
          strokeWidth="2"
        />
        <path
          d="M-50 180 C 240 110, 450 280, 720 190 C 960 110, 1100 250, 1250 170"
          fill="none"
          stroke="#0B2545"
          strokeWidth="1.8"
        />
        <path
          d="M-50 300 C 220 230, 480 390, 740 310 C 980 230, 1110 350, 1250 280"
          fill="none"
          stroke="#1E5AA8"
          strokeWidth="2"
        />
        <path
          d="M-50 420 C 260 350, 520 490, 780 410 C 1010 340, 1130 450, 1250 390"
          fill="none"
          stroke="#D99B26"
          strokeWidth="2"
        />
        <circle cx="1080" cy="110" r="36" fill="none" stroke="#1E5AA8" strokeWidth="1.6" strokeDasharray="5 5" />
        <circle cx="160" cy="410" r="28" fill="none" stroke="#0B2545" strokeWidth="1.6" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-center lg:gap-0">
          {/* Hub Kiri + Busur Lengkung */}
          <div className="relative flex w-full items-center justify-center lg:w-[440px] lg:shrink-0 lg:justify-start">
            <div className="relative z-10 max-w-[260px] text-center lg:pl-2 lg:text-left">
              <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl sm:leading-tight">
                Alur Pemungutan Suara
              </h2>
            </div>

            {/* Grafik Busur & Garis Penghubung (Desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 240 420"
              className="pointer-events-none hidden lg:block lg:h-[420px] lg:w-[240px] lg:-ml-16 lg:-mr-10 shrink-0"
            >
              <defs>
                <linearGradient id="pemiraArcGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E5AA8" />
                  <stop offset="100%" stopColor="#0B2545" />
                </linearGradient>
              </defs>

              {/* Busur Tebal Bagian Dalam */}
              <path
                d="M 18 96 A 114 114 0 0 1 18 324"
                fill="none"
                stroke="url(#pemiraArcGrad)"
                strokeWidth="12"
                strokeLinecap="round"
              />

              {/* Busur Garis Putus-putus */}
              <path
                d="M 38 64 A 150 150 0 0 1 38 356"
                fill="none"
                stroke="#0B2545"
                strokeWidth="2"
                strokeDasharray="5 5"
              />

              {/* Titik ujung busur putus-putus */}
              <circle cx="38" cy="64" r="4.5" fill="#0B2545" />
              <circle cx="38" cy="356" r="4.5" fill="#0B2545" />

              {/* Garis cabang ke Pill 01 */}
              <line
                x1="126"
                y1="108"
                x2="232"
                y2="68"
                stroke="#0B2545"
                strokeWidth="2"
              />
              <circle cx="126" cy="108" r="5" fill="#0B2545" />

              {/* Garis cabang ke Pill 02 */}
              <line
                x1="164"
                y1="210"
                x2="238"
                y2="210"
                stroke="#0B2545"
                strokeWidth="2"
              />
              <circle cx="164" cy="210" r="5" fill="#0B2545" />

              {/* Garis cabang ke Pill 03 */}
              <line
                x1="126"
                y1="312"
                x2="232"
                y2="352"
                stroke="#0B2545"
                strokeWidth="2"
              />
              <circle cx="126" cy="312" r="5" fill="#0B2545" />
            </svg>
          </div>

          {/* 3 Kapsul Tahapan (01, 02, 03) */}
          <div className="relative z-10 flex w-full flex-1 flex-col gap-6 lg:gap-7">
            {VOTING_FLOW_STEPS.map((item, idx) => {
              const style = STEP_STYLES[idx] ?? STEP_STYLES[0];
              const IconComponent = style.Icon;
              return (
                <article
                  key={item.stepNumber}
                  className={`relative flex items-center ${style.offsetClass}`}
                >
                  {/* Badge Nomor Lingkaran */}
                  <div className="relative z-20 -mr-6 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-navy-900 bg-navy-950 font-mono text-sm font-bold text-white shadow-md ring-4 ring-slate-50 sm:h-14 sm:w-14 sm:text-base">
                    {item.stepNumber}
                  </div>

                  {/* Bingkai Kapsul Ganda */}
                  <div className="w-full rounded-full border-2 border-navy-900 bg-white p-1.5 shadow-sm transition-transform duration-200 hover:translate-x-1">
                    <div
                      className={`flex items-center justify-between gap-4 rounded-full py-4 pl-9 pr-5 text-white sm:py-5 sm:pl-10 sm:pr-7 ${style.pillBg}`}
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
                          {item.phase}
                        </span>
                        <h3 className="text-sm font-bold sm:text-lg">
                          {item.title}
                        </h3>
                      </div>

                      <div className="hidden shrink-0 items-center justify-center rounded-full bg-white/15 p-2.5 text-white sm:flex">
                        <IconComponent className="h-7 w-7" />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
