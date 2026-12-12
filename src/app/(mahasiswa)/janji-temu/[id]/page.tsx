import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AksesDitolak } from "@/components/AksesDitolak";
import { DetailFormulir } from "@/components/DetailFormulir";
import { LencanaStatusJanjiTemu, Panel } from "@/components/ui";
import { aksesPeran } from "@/lib/auth";
import { detailJanjiTemuUntukMahasiswa, PESAN_AKSES_JANJI_TEMU } from "@/lib/layanan/janji-temu";

export const metadata: Metadata = { title: "Detail Janji Temu · Layanan Konseling Kampus" };

/** Detail janji temu milik Mahasiswa (A-50; UC-08 TN-1, AC-N02.2). */
export default async function DetailJanjiTemuPage({ params }: PageProps<"/janji-temu/[id]">) {
  const { pengguna, diizinkan } = await aksesPeran("MAHASISWA");
  if (!diizinkan) return null;
  const { id } = await params;

  const hasil = await detailJanjiTemuUntukMahasiswa(pengguna.id, id);
  // Janji temu milik orang lain dan janji temu yang tidak ada ditolak dengan pesan yang sama.
  if (hasil.status !== "ok") return <AksesDitolak pesan={PESAN_AKSES_JANJI_TEMU} />;
  const { janjiTemu } = hasil;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/dasbor" className="inline-flex items-center gap-1 text-zinc-700 underline hover:text-zinc-900">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Kembali ke Dasbor
      </Link>
      <Panel
        judul={
          <span className="flex flex-wrap items-center gap-3">
            Janji Temu dengan {janjiTemu.slot.konselor.namaLengkap}
            <LencanaStatusJanjiTemu status={janjiTemu.status} />
          </span>
        }
      >
        <DetailFormulir janjiTemu={janjiTemu} tampilkanKonselor />
      </Panel>
    </div>
  );
}
