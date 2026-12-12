import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PanelNotifikasi } from "@/components/PanelNotifikasi";
import { LencanaStatusSlot, gabung, kelasTombolKedua } from "@/components/ui";
import { aksesPeran } from "@/lib/auth";
import { LABEL_STATUS_JANJI_TEMU, type StatusJanjiTemu } from "@/lib/domain";
import { slotPilihanJadwalUlang } from "@/lib/layanan/janji-temu";
import { slotKonselorPadaTanggal, tanggalBerslot } from "@/lib/layanan/slot";
import {
  NAMA_BULAN,
  formatRentangJam,
  formatTanggalPanjang,
  hariDalamMinggu,
  sekarang,
  tambahHari,
  tanggalValid,
  tanggalWIB,
  waktuSlot,
} from "@/lib/waktu";
import { AksiJanjiTemu } from "./AksiJanjiTemu";
import { FormTambahSlot } from "./FormTambahSlot";
import { TombolTutupSlot } from "./TombolTutupSlot";

export const metadata: Metadata = { title: "Kalender · Layanan Konseling Kampus" };

const HEADER_HARI = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"];

/** Dasbor Konselor – Kalender (UC-02, UC-07, UC-08, UC-09; FR-03 s.d. FR-07, FR-22 s.d. FR-25; wireframe Gambar 3 dan 4). */
export default async function HalamanKalender({ searchParams }: PageProps<"/kalender">) {
  const { pengguna, diizinkan } = await aksesPeran("KONSELOR");
  if (!diizinkan) return null;
  const { tanggal: tanggalDiminta } = await searchParams;

  const hariIni = tanggalWIB(sekarang());
  const tanggalDipilih = typeof tanggalDiminta === "string" && tanggalValid(tanggalDiminta) ? tanggalDiminta : hariIni;

  const awalBulan = `${tanggalDipilih.slice(0, 7)}-01`;
  const hariBulan: string[] = [];
  for (let t = awalBulan; t.slice(0, 7) === awalBulan.slice(0, 7); t = tambahHari(t, 1)) hariBulan.push(t);
  const akhirBulan = hariBulan[hariBulan.length - 1];
  const bulanSebelumnya = `${tambahHari(awalBulan, -1).slice(0, 7)}-01`;
  const bulanBerikutnya = tambahHari(akhirBulan, 1);
  const kosongAwal = (hariDalamMinggu(awalBulan) + 6) % 7; // Senin = kolom pertama
  const [tahun, bulan] = awalBulan.split("-").map(Number);

  const [berslot, daftarSlot, slotTersediaMilikSaya] = await Promise.all([
    tanggalBerslot(pengguna.id, awalBulan, akhirBulan),
    slotKonselorPadaTanggal(pengguna.id, tanggalDipilih),
    slotPilihanJadwalUlang(pengguna.id),
  ]);
  const kini = sekarang();
  const slotPilihan = slotTersediaMilikSaya.map((s) => ({
    id: s.id,
    label: `${formatTanggalPanjang(s.tanggal)} · ${formatRentangJam(s.jamMulai, s.jamSelesai)}`,
  }));
  const teksBatasH2 = (tanggal: string) => {
    const batas = tambahHari(tanggal, -2);
    return `${formatTanggalPanjang(batas)} pukul 23.59`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr_18rem]">
      {/* Kolom kiri: kalender bulan + Tambah Slot */}
      <div className="space-y-4">
        <nav aria-label="Kalender" className="rounded-md border border-zinc-400 bg-zinc-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <Link href={`/kalender?tanggal=${bulanSebelumnya}`} aria-label="Bulan sebelumnya" className="rounded p-1 hover:bg-zinc-200">
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </Link>
            <span className="font-semibold text-zinc-900">{NAMA_BULAN[bulan - 1]} {tahun}</span>
            <Link href={`/kalender?tanggal=${bulanBerikutnya}`} aria-label="Bulan berikutnya" className="rounded p-1 hover:bg-zinc-200">
              <ChevronRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-sm">
            {HEADER_HARI.map((h) => (
              <span key={h} className="font-semibold text-zinc-700">{h}</span>
            ))}
            {Array.from({ length: kosongAwal }, (_, i) => <span key={`kosong-${i}`} />)}
            {hariBulan.map((t) => {
              const dipilih = t === tanggalDipilih;
              return (
                <Link
                  key={t}
                  href={`/kalender?tanggal=${t}`}
                  aria-current={dipilih ? "date" : undefined}
                  aria-label={`${formatTanggalPanjang(t)}${berslot.has(t) ? ", memiliki slot" : ""}`}
                  className={gabung(
                    "relative rounded py-1 text-zinc-900 hover:bg-zinc-200",
                    dipilih && "border border-zinc-800 bg-zinc-300 font-bold",
                    t === hariIni && !dipilih && "underline",
                  )}
                >
                  {Number(t.slice(8))}
                  {berslot.has(t) && <span aria-hidden className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-zinc-800" />}
                </Link>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-zinc-600">● = tanggal yang memiliki slot</p>
        </nav>
        <FormTambahSlot key={tanggalDipilih} tanggalAwal={tanggalDipilih} />
      </div>

      {/* Kolom tengah: slot pada tanggal terpilih */}
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-zinc-900">{formatTanggalPanjang(tanggalDipilih)}</h1>
        {daftarSlot.length === 0 && (
          <p className="rounded-md border border-zinc-400 bg-white p-6 text-center text-zinc-700">Belum ada slot pada tanggal ini.</p>
        )}
        <ul className="space-y-3">
          {daftarSlot.map((slot) => {
            const janjiTemu = slot.janjiTemuTerisi;
            const menunggu = janjiTemu?.status === "MENUNGGU_KONFIRMASI";
            const sesiDimulai = waktuSlot(slot.tanggal, slot.jamMulai) <= kini;
            return (
              <li key={slot.id} className="space-y-3 rounded-md border border-zinc-500 bg-white p-4">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-lg font-semibold text-zinc-900">{formatRentangJam(slot.jamMulai, slot.jamSelesai)}</span>
                  <LencanaStatusSlot status={slot.status} />
                </div>
                {slot.status === "TERSEDIA" && <TombolTutupSlot slotId={slot.id} />}
                {slot.status === "TERPESAN" && janjiTemu && (
                  <>
                    <p className="text-zinc-800">
                      {janjiTemu.mahasiswa.namaLengkap} · {LABEL_STATUS_JANJI_TEMU[janjiTemu.status as StatusJanjiTemu]}
                    </p>
                    {/* FR-07: Batalkan dan Jadwalkan Ulang menggantikan Tutup Slot. */}
                    <div className="flex flex-wrap items-center gap-3">
                      {menunggu || sesiDimulai ? (
                        <>
                          <button type="button" disabled className={kelasTombolKedua}>Batalkan</button>
                          <button type="button" disabled className={kelasTombolKedua}>Jadwalkan Ulang</button>
                          {menunggu ? (
                            // A-22: pengajuan yang belum diputuskan ditangani di menu Pengajuan.
                            <Link href={`/pengajuan/${janjiTemu.id}`} className="text-sm italic text-zinc-700 underline">
                              Putuskan pengajuan ini di menu Pengajuan.
                            </Link>
                          ) : (
                            // A-45: sesi yang sudah dimulai tidak bisa diubah.
                            <span className="text-sm italic text-zinc-600">Sesi sudah dimulai atau selesai.</span>
                          )}
                        </>
                      ) : (
                        <AksiJanjiTemu
                          janjiTemuId={janjiTemu.id}
                          jadwalSaatIni={`${formatTanggalPanjang(slot.tanggal)} · ${formatRentangJam(slot.jamMulai, slot.jamSelesai)} · ${janjiTemu.mahasiswa.namaLengkap}`}
                          slotPilihan={slotPilihan}
                          batasH2={teksBatasH2(slot.tanggal)}
                        />
                      )}
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-sm italic text-zinc-600">Slot Terpesan tidak bisa ditutup; gunakan Batalkan atau Jadwalkan Ulang.</p>
      </div>

      <PanelNotifikasi penggunaId={pengguna.id} />
    </div>
  );
}
