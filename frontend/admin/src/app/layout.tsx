import type { Metadata } from "next";
import "./globals.css";
import { AdminAuthProvider } from "@/context/AdminAuthContext";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel | PEMIRA POLINELA 2026",
    template: "%s | Admin PEMIRA POLINELA",
  },
  description:
    "Pusat kendali administrasi Sistem Informasi Pemilihan Raya (PEMIRA) Politeknik Negeri Lampung.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <AdminAuthProvider>{children}</AdminAuthProvider>
      </body>
    </html>
  );
}
