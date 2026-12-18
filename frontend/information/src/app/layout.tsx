import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloatingButton } from "@/components/ui/WhatsAppFloatingButton";

export const metadata: Metadata = {
  title: {
    default: "PEMIRA POLINELA 2026 | Portal Informasi Resmi",
    template: "%s | PEMIRA POLINELA 2026",
  },
  description:
    "Pusat informasi resmi Pemilihan Raya Mahasiswa Politeknik Negeri Lampung: jadwal tahapan, alur voting, pengumuman, dokumentasi, aspirasi, dan hasil resmi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFloatingButton />
      </body>
    </html>
  );
}
