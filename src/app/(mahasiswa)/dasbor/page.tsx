import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { PanelNotifikasi } from "@/components/PanelNotifikasi";
import { KotakPesan, LencanaStatusJanjiTemu, kelasTombolUtama } from "@/components/ui";
import { aksesPeran } from "@/lib/auth";
import { janjiTemuMahasiswa } from "@/lib/layanan/janji-temu";
import { formatRentangJam, formatTanggalPanjang } from "@/lib/waktu";

export const metadata: Metadata = { title: "Dasbor · Layanan Konseling Kampus" };

/** Dasbor Mahasiswa (UC-08, FR-27; wireframe Gambar 9). */
export default async function DasborMahasiswa({ searchParams }: PageProps<"/dasbor">) {
  const { pengguna, diizinkan } = await aksesPeran("MAHASISWA");
  if (!diizinkan) return null;
  const { terkirim } = await searchParams;
  const daftar = await janjiTemuMahasiswa(pengguna.id);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold text-zinc-900">Janji Temu Saya</h1>
          <Link href="/pesan" className={kelasTombolUtama}>
            <CalendarPlus className="h-4 w-4" aria-hidden />
            Pesan Janji Temu
          </Link>
        </div>

        {terkirim === "1" && (
          <KotakPesan peran="status">Pengajuan terkirim dengan status Menunggu konfirmasi.</KotakPesan>
        )}

        <div className="overflow-x-auto rounded-md border border-zinc-400 bg-white">
          <table className="w-full text-left">
            <thead className="bg-zinc-200 text-zinc-900">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">Tanggal</th>
                <th scope="col" className="px-4 py-2 font-semibold">Jam</th>
                <th scope="col" className="px-4 py-2 font-semibold">Konselor</th>
                <th scope="col" className="px-4 py-2 font-semibold">Status</th>
                <th scope="col" className="px-4 py-2"><span className="sr-only">Detail</span></th>
              </tr>
            </thead>
            <tbody>
              {daftar.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-zinc-600">
                    Belum ada janji temu. Pilih “Pesan Janji Temu” untuk memesan sesi konseling.
                  </td>
                </tr>
              )}
              {daftar.map((j) => (
                <tr key={j.id} className="border-t border-zinc-300">
                  <td className="px-4 py-3">{formatTanggalPanjang(j.slot.tanggal)}</td>
                  <td className="px-4 py-3">{formatRentangJam(j.slot.jamMulai, j.slot.jamSelesai)}</td>
                  <td className="px-4 py-3">{j.slot.konselor.namaLengkap}</td>
                  <td className="px-4 py-3"><LencanaStatusJanjiTemu status={j.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/janji-temu/${j.id}`} className="text-sm text-zinc-700 underline hover:text-zinc-900">
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm italic text-zinc-600">Hanya janji temu milik Anda yang ditampilkan.</p>
      </div>

      <PanelNotifikasi penggunaId={pengguna.id} />
    </div>
  );
}
