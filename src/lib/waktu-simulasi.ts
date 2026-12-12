/**
 * Penyimpanan waktu simulasi dari panel "Simulasi Waktu Sistem (Mode Pengujian)".
 *
 * Disimpan di file lokal (bawaan: .waktu-simulasi.json di root proyek) agar semua
 * pengguna (Mahasiswa dan Konselor) melihat jam sistem yang sama dan nilainya
 * bertahan saat server dimulai ulang. Lokasi bisa diganti dengan FILE_WAKTU_SIMULASI.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

function lokasiFile(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.FILE_WAKTU_SIMULASI ?? ".waktu-simulasi.json");
}

export function bacaWaktuSimulasiTersimpan(): Date | null {
  const file = lokasiFile();
  if (!existsSync(/*turbopackIgnore: true*/ file)) return null;
  try {
    const { waktu } = JSON.parse(readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as { waktu?: string };
    const hasil = waktu ? new Date(waktu) : null;
    return hasil && !Number.isNaN(hasil.getTime()) ? hasil : null;
  } catch {
    return null;
  }
}

export function simpanWaktuSimulasi(waktu: Date | null) {
  const file = lokasiFile();
  if (waktu === null) {
    rmSync(/*turbopackIgnore: true*/ file, { force: true });
    return;
  }
  writeFileSync(/*turbopackIgnore: true*/ file, JSON.stringify({ waktu: waktu.toISOString() }, null, 2));
}

/** Mode pengujian aktif kecuali MODE_PENGUJIAN=false. */
export function modePengujianAktif(): boolean {
  return process.env.MODE_PENGUJIAN?.trim().toLowerCase() !== "false";
}
