"use client";

import React, { useEffect, useState } from "react";
import { apiFetchBlob } from "@/lib/apiClient";
import { VotingCandidateItem } from "@/types/voting";

export function CandidateBallotCard({
  candidate,
  canVote,
  onViewDetail,
  onSelectVote,
}: {
  candidate: VotingCandidateItem;
  canVote: boolean;
  onViewDetail: (candidate: VotingCandidateItem) => void;
  onSelectVote: (candidate: VotingCandidateItem) => void;
}) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!candidate.photo_path) {
      return;
    }

    apiFetchBlob(`/voting/candidates/${candidate.id}/photo`)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPhotoUrl(objectUrl);
      })
      .catch(() => {
        if (active) setPhotoUrl(null);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [candidate.id, candidate.photo_path, candidate.photo_version]);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Header Nomor Urut */}
      <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gold font-mono text-lg font-extrabold text-navy-950">
            0{candidate.ballot_number}
          </span>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
              Surat Suara Resmi
            </p>
            <h2 className="text-lg font-bold">
              Pasangan Calon Nomor Urut {candidate.ballot_number}
            </h2>
          </div>
        </div>
      </div>

      {/* Foto Ketua & Wakil Ketua dalam Satu Kartu */}
      <div className="p-6">
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt={`Foto Pasangan Calon Nomor Urut ${candidate.ballot_number}`}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs font-medium text-slate-500">
              Foto Resmi Pasangan Calon 0{candidate.ballot_number}
            </div>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <p className="text-[11px] font-bold text-brand-blue uppercase">
              Calon Ketua
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {candidate.president_name}
            </p>
            <p className="text-xs text-slate-500">
              {candidate.president_program ?? "-"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-brand-blue uppercase">
              Calon Wakil Ketua
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {candidate.vice_president_name}
            </p>
            <p className="text-xs text-slate-500">
              {candidate.vice_president_program ?? "-"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onViewDetail(candidate)}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-bold text-navy-900 transition-colors hover:bg-slate-100 sm:text-sm"
          >
            Visi, Misi &amp; Program
          </button>
          <button
            type="button"
            disabled={!canVote}
            onClick={() => onSelectVote(candidate)}
            className="flex-1 rounded-xl bg-brand-blue px-4 py-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:text-sm"
          >
            Pilih Paslon 0{candidate.ballot_number}
          </button>
        </div>
      </div>
    </article>
  );
}
