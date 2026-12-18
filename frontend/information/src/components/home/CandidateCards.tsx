import React from "react";
import Image from "next/image";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/Icons";
import { CandidatePairSummary } from "@/types/pemira";

export function CandidatePairCard({
  pair,
  onSelect,
}: {
  pair: CandidatePairSummary;
  onSelect: (pair: CandidatePairSummary) => void;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div
        className="flex items-center justify-between gap-3 px-6 py-4 text-white"
        style={{ backgroundColor: pair.accentColor }}
      >
        <div className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 font-mono text-lg font-bold">
            0{pair.ballotNumber}
          </span>
          <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
            Pasangan Calon Nomor Urut {pair.ballotNumber}
          </h3>
        </div>
        <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
          Data Simulasi
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
              <Image
                src={pair.presidentPhotoUrl}
                alt={`Foto ${pair.presidentName}`}
                fill
                unoptimized={pair.presidentPhotoUrl.startsWith("http")}
                sizes="(max-width: 768px) 45vw, 260px"
                className="object-cover object-top"
              />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-brand-blue uppercase">
              Calon Ketua
            </p>
            <p className="text-sm font-bold text-navy-900">
              {pair.presidentName}
            </p>
            <p className="text-xs text-slate-500">{pair.presidentProgram}</p>
          </div>
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
              <Image
                src={pair.vicePresidentPhotoUrl}
                alt={`Foto ${pair.vicePresidentName}`}
                fill
                unoptimized={pair.vicePresidentPhotoUrl.startsWith("http")}
                sizes="(max-width: 768px) 45vw, 260px"
                className="object-cover object-top"
              />
            </div>
            <p className="mt-2.5 text-xs font-semibold text-brand-blue uppercase">
              Calon Wakil Ketua
            </p>
            <p className="text-sm font-bold text-navy-900">
              {pair.vicePresidentName}
            </p>
            <p className="text-xs text-slate-500">
              {pair.vicePresidentProgram}
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onSelect(pair)}
            aria-label={`Lihat profil lengkap Pasangan Calon Nomor Urut ${pair.ballotNumber}`}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-300 bg-white px-4 text-xs font-semibold text-navy-900 shadow-xs transition-all hover:border-brand-blue hover:bg-brand-blue hover:text-white"
          >
            <span>Lihat Profil</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function CandidateProfileModal({
  pair,
  onClose,
}: {
  pair: CandidatePairSummary | null;
  onClose: () => void;
}) {
  if (!pair) return null;

  const members = [
    {
      role: "Calon Ketua",
      name: pair.presidentName,
      batch: pair.presidentBatch,
      program: pair.presidentProgram,
      department: pair.presidentDepartment,
      photoUrl: pair.presidentPhotoUrl,
    },
    {
      role: "Calon Wakil Ketua",
      name: pair.vicePresidentName,
      batch: pair.vicePresidentBatch,
      program: pair.vicePresidentProgram,
      department: pair.vicePresidentDepartment,
      photoUrl: pair.vicePresidentPhotoUrl,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="candidate-profile-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div
          className="flex items-start justify-between gap-4 px-6 py-5 text-white sm:px-8"
          style={{ backgroundColor: pair.accentColor }}
        >
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 font-mono text-lg font-bold">
              0{pair.ballotNumber}
            </span>
            <h3
              id="candidate-profile-title"
              className="text-xl font-bold tracking-tight sm:text-2xl"
            >
              Pasangan Calon Nomor Urut {pair.ballotNumber}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil kandidat"
            className="rounded-lg bg-white/15 p-1.5 text-white transition-colors hover:bg-white/25"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            {members.map((member) => (
              <div
                key={member.role}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-slate-200">
                  <Image
                    src={member.photoUrl}
                    alt={`Foto ${member.name}`}
                    fill
                    unoptimized={member.photoUrl.startsWith("http")}
                    sizes="(max-width: 768px) 80vw, 320px"
                    className="object-cover object-top"
                  />
                </div>
                <p className="mt-3 text-xs font-bold tracking-wider text-brand-blue uppercase">
                  {member.role}
                </p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Nama</dt>
                    <dd className="font-bold text-navy-900">{member.name}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Angkatan</dt>
                    <dd className="font-medium text-slate-800">
                      {member.batch}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Program Studi</dt>
                    <dd className="font-medium text-slate-800">
                      {member.program}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Jurusan</dt>
                    <dd className="font-medium text-slate-800">
                      {member.department}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <h4 className="text-xs font-bold tracking-wider text-brand-blue uppercase">
                Visi
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {pair.vision}
              </p>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-xs font-bold tracking-wider text-brand-blue uppercase">
                Misi
              </h4>
              <ul className="mt-2 space-y-2 text-sm leading-relaxed text-slate-700">
                {pair.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue" />
                    <span>{mission}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
