import Link from "next/link";
import { DetailFormulir } from "@/components/DetailFormulir";
import { KotakPesan, LencanaStatusJanjiTemu, LencanaUrgensi, gabung } from "@/components/ui";
import {
  daftarPengajuan,
  detailPengajuanUntukKonselor,
  PESAN_AKSES_PENGAJUAN,
} from "@/lib/layanan/janji-temu";
import { menitKeJam } from "@/lib/domain";
import { formatTanggalPendek } from "@/lib/waktu";
import { TombolKeputusan } from "./TombolKeputusan";

type Props = { konselorId: string; idTerpilih?: string; diputuskan?: string };

const PESAN_DIPUTUSKAN: Record<string, string> = {
  diterima: "Pengajuan diterima. Notifikasi dikirim ke dasbor Mahasiswa.",
  ditolak: "Pengajuan ditolak dan slot kembali Tersedia. Notifikasi dikirim ke dasbor Mahasiswa.",
};

/** Daftar Pengajuan (Konselor): UC-06, FR-17 s.d. FR-20; wireframe Gambar 5. */
export async function TampilanPengajuan({ konselorId, idTerpilih, diputuskan }: Props) {
  const [daftar, detail] = await Promise.all([
    daftarPengajuan(konselorId),
    idTerpilih ? detailPengajuanUntukKonselor(konselorId, idTerpilih) : null,
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Pengajuan Menunggu Konfirmasi</h1>
          <p className="text-sm italic text-zinc-600">Urutan: Mendesak di atas Reguler</p>
        </div>
        {diputuskan && PESAN_DIPUTUSKAN[diputuskan] && <KotakPesan peran="status">{PESAN_DIPUTUSKAN[diputuskan]}</KotakPesan>}
        <div className="overflow-x-auto rounded-md border border-zinc-400 bg-white">
          <table className="w-full text-left">
            <thead className="bg-zinc-200 text-zinc-900">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">Urgensi</th>
                <th scope="col" className="px-4 py-2 font-semibold">Mahasiswa</th>
                <th scope="col" className="px-4 py-2 font-semibold">Slot diminta</th>
              </tr>
            </thead>
            <tbody>
              {daftar.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-zinc-600">Tidak ada pengajuan yang menunggu konfirmasi.</td>
                </tr>
              )}
              {daftar.map((p) => (
                <tr key={p.id} className={gabung("border-t border-zinc-300", p.id === idTerpilih && "bg-zinc-100")}>
                  <td className="px-4 py-3"><LencanaUrgensi urgensi={p.tingkatUrgensi} /></td>
                  <td className="px-4 py-3">
                    <Link href={`/pengajuan/${p.id}`} aria-current={p.id === idTerpilih ? "true" : undefined} className="text-zinc-900 underline hover:text-zinc-700">
                      {p.mahasiswa.namaLengkap}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{formatTanggalPendek(p.slot.tanggal)}, {menitKeJam(p.slot.jamMulai)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section aria-label="Detail pengajuan" className="rounded-md border border-zinc-400 bg-zinc-50 p-4">
        {!detail && <p className="text-zinc-600">Pilih nama Mahasiswa pada daftar untuk melihat detail pengajuan.</p>}
        {/* UC-06 TN-1 / AC-N02.2: pengajuan milik Konselor lain tidak ditampilkan. */}
        {detail && detail.status !== "ok" && <KotakPesan>{PESAN_AKSES_PENGAJUAN}</KotakPesan>}
        {detail?.status === "ok" && (
          <div className="space-y-4">
            <h2 className="flex flex-wrap items-center gap-3 text-lg font-semibold text-zinc-900">
              Detail Pengajuan – {detail.janjiTemu.mahasiswa.namaLengkap}
              {detail.janjiTemu.status !== "MENUNGGU_KONFIRMASI" && <LencanaStatusJanjiTemu status={detail.janjiTemu.status} />}
            </h2>
            <DetailFormulir janjiTemu={detail.janjiTemu} />
            {detail.janjiTemu.status === "MENUNGGU_KONFIRMASI" && <TombolKeputusan janjiTemuId={detail.janjiTemu.id} />}
          </div>
        )}
      </section>
    </div>
  );
}
