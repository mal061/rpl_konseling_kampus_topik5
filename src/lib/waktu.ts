/**
 * Utilitas waktu. Semua tanggal dan jam sesi memakai WIB (UTC+7, asumsi A-10).
 * Tanggal disimpan sebagai "YYYY-MM-DD", jam sebagai menit sejak 00.00 (model-data.md).
 */
import { menitKeJam } from "./domain";
import { bacaWaktuSimulasiTersimpan, modePengujianAktif } from "./waktu-simulasi";

const OFFSET_WIB_MENIT = 7 * 60;

export type SumberWaktu = "panel" | "env" | "asli";

/**
 * Jam sistem beserta sumbernya. Urutan prioritas (asumsi A-12):
 * 1. Panel "Simulasi Waktu Sistem (Mode Pengujian)" (file .waktu-simulasi.json),
 * 2. variabel lingkungan SIMULATED_NOW,
 * 3. jam asli komputer.
 */
export function infoWaktu(): { waktu: Date; sumber: SumberWaktu } {
  const dariPanel = modePengujianAktif() ? bacaWaktuSimulasiTersimpan() : null;
  if (dariPanel) return { waktu: dariPanel, sumber: "panel" };
  const simulasi = process.env.SIMULATED_NOW?.trim();
  if (simulasi) {
    const waktu = new Date(simulasi);
    if (!Number.isNaN(waktu.getTime())) return { waktu, sumber: "env" };
  }
  return { waktu: new Date(), sumber: "asli" };
}

/** Jam sistem yang dipakai seluruh aturan bisnis (batas H-2, pengingat, slot lewat). */
export function sekarang(): Date {
  return infoWaktu().waktu;
}

/** Menit sejak 00.00 WIB dari sebuah Date. */
export function menitWIB(waktu: Date): number {
  const geser = new Date(waktu.getTime() + OFFSET_WIB_MENIT * 60_000);
  return geser.getUTCHours() * 60 + geser.getUTCMinutes();
}

/** Batas H-2: pukul 23.59.59 WIB pada 2 hari kalender sebelum tanggal sesi (glosarium, A-14). */
export function batasH2(tanggalSesi: string): Date {
  return new Date(`${tambahHari(tanggalSesi, -2)}T23:59:59+07:00`);
}

/** "Selasa, 8 Desember 2026 15.00" */
export function formatWaktuPanjang(waktu: Date): string {
  return `${formatTanggalPanjang(tanggalWIB(waktu))} ${menitKeJam(menitWIB(waktu))}`;
}

/** Tanggal WIB "YYYY-MM-DD" dari sebuah Date. */
export function tanggalWIB(waktu: Date): string {
  return new Date(waktu.getTime() + OFFSET_WIB_MENIT * 60_000).toISOString().slice(0, 10);
}

/** Waktu mulai sebuah slot sebagai Date. */
export function waktuSlot(tanggal: string, menit: number): Date {
  return new Date(`${tanggal}T${menitKeJam(menit).replace(".", ":")}:00+07:00`);
}

export function tanggalValid(tanggal: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return false;
  const [t, b, h] = tanggal.split("-").map(Number);
  const d = new Date(Date.UTC(t, b - 1, h));
  return d.getUTCFullYear() === t && d.getUTCMonth() === b - 1 && d.getUTCDate() === h;
}

function keDateUTC(tanggal: string): Date {
  const [t, b, h] = tanggal.split("-").map(Number);
  return new Date(Date.UTC(t, b - 1, h));
}

export function tambahHari(tanggal: string, jumlah: number): string {
  const d = keDateUTC(tanggal);
  d.setUTCDate(d.getUTCDate() + jumlah);
  return d.toISOString().slice(0, 10);
}

/** 0 = Minggu, 1 = Senin, ... 6 = Sabtu. */
export function hariDalamMinggu(tanggal: string): number {
  return keDateUTC(tanggal).getUTCDay();
}

export const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const NAMA_HARI_PENDEK = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
export const NAMA_BULAN_PENDEK = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "Jumat, 11 Desember 2026" */
export function formatTanggalPanjang(tanggal: string): string {
  const [t, b, h] = tanggal.split("-").map(Number);
  return `${NAMA_HARI[hariDalamMinggu(tanggal)]}, ${h} ${NAMA_BULAN[b - 1]} ${t}`;
}

/** "Jum 11 Des" */
export function formatTanggalPendek(tanggal: string): string {
  const [, b, h] = tanggal.split("-").map(Number);
  return `${NAMA_HARI_PENDEK[hariDalamMinggu(tanggal)]} ${h} ${NAMA_BULAN_PENDEK[b - 1]}`;
}

/** "Jumat, 11 Desember 2026" tanpa hari: "11 Desember 2026" */
export function formatTanggalTanpaHari(tanggal: string): string {
  const [t, b, h] = tanggal.split("-").map(Number);
  return `${h} ${NAMA_BULAN[b - 1]} ${t}`;
}

/** "09.00–10.00" */
export function formatRentangJam(mulai: number, selesai: number): string {
  return `${menitKeJam(mulai)}–${menitKeJam(selesai)}`;
}
