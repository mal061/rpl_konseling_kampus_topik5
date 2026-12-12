/**
 * Nilai enum dan label tampilan sesuai docs/model-data.md Bagian 3.
 * Kolom enum disimpan sebagai TEXT di SQLite, jadi modul ini menjadi satu-satunya
 * sumber nilai yang sah (dipakai aplikasi, validasi Zod, dan seed).
 */
import { z } from "zod";

export const PERAN = ["MAHASISWA", "KONSELOR"] as const;
export type Peran = (typeof PERAN)[number];
export const peranSchema = z.enum(PERAN);
export const LABEL_PERAN: Record<Peran, string> = {
  MAHASISWA: "Mahasiswa",
  KONSELOR: "Konselor",
};

export const STATUS_SLOT = ["TERSEDIA", "TERPESAN", "DITUTUP"] as const;
export type StatusSlot = (typeof STATUS_SLOT)[number];
export const statusSlotSchema = z.enum(STATUS_SLOT);
export const LABEL_STATUS_SLOT: Record<StatusSlot, string> = {
  TERSEDIA: "Tersedia",
  TERPESAN: "Terpesan",
  DITUTUP: "Ditutup",
};

export const STATUS_JANJI_TEMU = [
  "MENUNGGU_KONFIRMASI",
  "DITERIMA",
  "DITOLAK",
  "DIBATALKAN",
  "DIJADWALKAN_ULANG",
] as const;
export type StatusJanjiTemu = (typeof STATUS_JANJI_TEMU)[number];
export const statusJanjiTemuSchema = z.enum(STATUS_JANJI_TEMU);
export const LABEL_STATUS_JANJI_TEMU: Record<StatusJanjiTemu, string> = {
  MENUNGGU_KONFIRMASI: "Menunggu konfirmasi",
  DITERIMA: "Diterima",
  DITOLAK: "Ditolak",
  DIBATALKAN: "Dibatalkan",
  DIJADWALKAN_ULANG: "Dijadwalkan ulang",
};

/** Janji temu aktif (glosarium SRS). */
export const STATUS_AKTIF: readonly StatusJanjiTemu[] = ["DITERIMA", "DIJADWALKAN_ULANG"];
/** Status yang menempati slot (slotTerisiId terisi), model-data.md 3.3. */
export const STATUS_MENEMPATI_SLOT: readonly StatusJanjiTemu[] = [
  "MENUNGGU_KONFIRMASI",
  "DITERIMA",
  "DIJADWALKAN_ULANG",
];
/** Status yang menjadikan Konselor sebagai "Konselor yang menangani", model-data.md 5.5. */
export const STATUS_PERNAH_AKTIF: readonly StatusJanjiTemu[] = [
  "DITERIMA",
  "DIJADWALKAN_ULANG",
  "DIBATALKAN",
];

export const TINGKAT_URGENSI = ["MENDESAK", "REGULER"] as const;
export type TingkatUrgensi = (typeof TINGKAT_URGENSI)[number];
export const tingkatUrgensiSchema = z.enum(TINGKAT_URGENSI);
export const LABEL_TINGKAT_URGENSI: Record<TingkatUrgensi, string> = {
  MENDESAK: "Mendesak",
  REGULER: "Reguler",
};

export const JENIS_NOTIFIKASI = ["PERUBAHAN_STATUS", "PENGINGAT_H1", "PENGINGAT_30_MENIT"] as const;
export type JenisNotifikasi = (typeof JENIS_NOTIFIKASI)[number];
export const jenisNotifikasiSchema = z.enum(JENIS_NOTIFIKASI);
export const LABEL_JENIS_NOTIFIKASI: Record<JenisNotifikasi, string> = {
  PERUBAHAN_STATUS: "Status berubah",
  PENGINGAT_H1: "Pengingat H-1",
  PENGINGAT_30_MENIT: "Pengingat 30 menit",
};

/** Mengubah "HH.MM" atau "HH:MM" menjadi menit sejak 00.00. */
export function jamKeMenit(jam: string): number {
  const cocok = /^(\d{1,2})[.:](\d{2})$/.exec(jam.trim());
  if (!cocok) throw new Error(`Format jam tidak valid: ${jam}`);
  const [jamStr, menitStr] = [cocok[1], cocok[2]];
  const total = Number(jamStr) * 60 + Number(menitStr);
  if (Number(menitStr) > 59 || total > 1439) throw new Error(`Jam di luar rentang: ${jam}`);
  return total;
}

/** Mengubah menit sejak 00.00 menjadi "HH.MM" (format wireframe). */
export function menitKeJam(menit: number): string {
  const j = Math.floor(menit / 60).toString().padStart(2, "0");
  const m = (menit % 60).toString().padStart(2, "0");
  return `${j}.${m}`;
}
