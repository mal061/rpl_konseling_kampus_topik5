import type { Metadata } from "next";
import { PanelSimulasiWaktu } from "@/components/PanelSimulasiWaktu";
import "./globals.css";

// Tidak memakai next/font/google: semua aset disajikan lokal tanpa permintaan
// ke pihak ketiga (NFR-03, asumsi A-64).

export const metadata: Metadata = {
  title: "Layanan Konseling Kampus",
  description: "Sistem pemesanan janji temu konseling antara mahasiswa dan konselor kampus.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <PanelSimulasiWaktu />
      </body>
    </html>
  );
}
