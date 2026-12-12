import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AksesDitolak } from "@/components/AksesDitolak";
import { aksesPeran } from "@/lib/auth";
import { PESAN_AKSES_CASE_NOTES, klienUntukKonselor } from "@/lib/layanan/case-notes";
import { PanelCaseNotes } from "./PanelCaseNotes";

export const metadata: Metadata = { title: "Case Notes Klien · Layanan Konseling Kampus" };

/**
 * Case Notes seorang klien (UC-10; wireframe Gambar 6).
 * Halaman ini TIDAK memuat isi case notes: isi baru dikirim ke peramban setelah
 * kata sandi khusus diverifikasi (FR-31, AC-31.1).
 */
export default async function HalamanCaseNotesKlien({ params }: PageProps<"/case-notes/[mahasiswaId]">) {
  const { pengguna, diizinkan } = await aksesPeran("KONSELOR");
  if (!diizinkan) return null;
  const { mahasiswaId } = await params;

  // NFR-01 / AC-34.2: hanya Konselor yang menangani; formulir kata sandi pun tidak ditampilkan (A-59).
  const klien = await klienUntukKonselor(pengguna.id, mahasiswaId);
  if (!klien) return <AksesDitolak pesan={PESAN_AKSES_CASE_NOTES} />;

  return (
    <div className="space-y-4">
      <Link href="/case-notes" className="inline-flex items-center gap-1 text-zinc-700 underline hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Daftar klien
      </Link>
      {/* key: setiap kunjungan memulai komponen baru dalam keadaan terkunci. */}
      <PanelCaseNotes
        key={klien.id}
        mahasiswaId={klien.id}
        namaKlien={`${klien.namaLengkap}${klien.programStudi ? ` (${klien.programStudi})` : ""}`}
      />
    </div>
  );
}
