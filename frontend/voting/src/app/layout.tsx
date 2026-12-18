import type { Metadata } from "next";
import "./globals.css";
import { VoterAuthProvider } from "@/context/VoterAuthContext";

export const metadata: Metadata = {
  title: {
    default: "E-Voting PEMIRA POLINELA 2026",
    template: "%s | E-Voting PEMIRA POLINELA",
  },
  description:
    "Sistem pemungutan suara elektronik mahasiswa Politeknik Negeri Lampung yang rahasia, langsung, dan aman.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <VoterAuthProvider>{children}</VoterAuthProvider>
      </body>
    </html>
  );
}
