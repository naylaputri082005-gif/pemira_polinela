import React from "react";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { ELECTION_META } from "@/data/pemiraData";

export function WhatsAppFloatingButton() {
  return (
    <a
      href={ELECTION_META.whatsappComplaintUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Pengaduan melalui WhatsApp Panitia PEMIRA"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/25 transition-all hover:-translate-y-0.5 hover:bg-emerald-500 focus:ring-4 focus:ring-emerald-500/30 focus:outline-none sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span>Pengaduan</span>
    </a>
  );
}
