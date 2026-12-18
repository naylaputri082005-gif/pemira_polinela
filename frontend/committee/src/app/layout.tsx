import type { Metadata } from "next";
import "./globals.css";
import { CommitteeAuthProvider } from "@/context/CommitteeAuthContext";

export const metadata: Metadata = {
  title: {
    default: "Portal Panitia | PEMIRA POLINELA 2026",
    template: "%s | Panitia PEMIRA POLINELA",
  },
  description:
    "Portal operasional Panitia Pemilihan Raya Mahasiswa Politeknik Negeri Lampung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <CommitteeAuthProvider>{children}</CommitteeAuthProvider>
      </body>
    </html>
  );
}
