import type { Metadata } from "next";
import "./globals.css";
import { CandidateAuthProvider } from "@/context/CandidateAuthContext";

export const metadata: Metadata = {
  title: {
    default: "Pendaftaran Kandidat | PEMIRA POLINELA 2026",
    template: "%s | Pendaftaran Kandidat PEMIRA POLINELA",
  },
  description:
    "Portal pendaftaran resmi bakal pasangan calon Pemilihan Raya Mahasiswa Politeknik Negeri Lampung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <CandidateAuthProvider>{children}</CandidateAuthProvider>
      </body>
    </html>
  );
}
