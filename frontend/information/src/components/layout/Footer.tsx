import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ShieldCheckIcon } from "@/components/ui/Icons";
import { ELECTION_META } from "@/data/pemiraData";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <BrandLogo tone="light" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              {ELECTION_META.organizerName} — Portal pusat informasi resmi pelaksanaan Pemilihan Raya mahasiswa {ELECTION_META.institutionName}.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
              <ShieldCheckIcon className="h-4 w-4 text-amber-400" />
              <span>
                Portal publik hanya mengakses data non-sensitif; suara pemilih dipisahkan dari identitas.
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Navigasi Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/#jadwal" className="hover:text-white transition-colors">
                  Jadwal &amp; Tahapan
                </Link>
              </li>
              <li>
                <Link href="/pengumuman" className="hover:text-white transition-colors">
                  Pengumuman Resmi
                </Link>
              </li>
              <li>
                <Link href="/dokumentasi" className="hover:text-white transition-colors">
                  Dokumentasi &amp; Arsip
                </Link>
              </li>
              <li>
                <Link href="/pengaduan" className="hover:text-white transition-colors">
                  Pengaduan &amp; Aspirasi
                </Link>
              </li>
              <li>
                <Link href="/hasil" className="hover:text-white transition-colors">
                  Hasil Pemilihan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
              Sekretariat &amp; Ekosistem
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {ELECTION_META.secretariatAddress}
            </p>
            <p className="mt-2 text-sm text-amber-300">
              {ELECTION_META.officialEmail}
            </p>
            <div className="mt-4 border-t border-white/10 pt-3 text-xs text-slate-400 space-y-1">
              <p>info.pemira-polinela.id (Portal Publik)</p>
              <p>vote.pemira-polinela.id (E-Voting Mahasiswa)</p>
              <p>daftar.pemira-polinela.id (Pendaftaran Paslon)</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            &copy; 2017 {ELECTION_META.organizerName}. Seluruh hak cipta dilindungi.
          </p>
          <p>
            Tahap 1 — Antarmuka Website Informasi (Data Simulasi Siap Integrasi API)
          </p>
        </div>
      </div>
    </footer>
  );
}
