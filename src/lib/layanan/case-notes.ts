/**
 * Case notes terproteksi kata sandi khusus (UC-10: FR-31 s.d. FR-34, NFR-01;
 * model-data.md 5.5 dan 5.7).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma";
import { STATUS_AKTIF, STATUS_PERNAH_AKTIF } from "../domain";
import { formatRentangJam, formatTanggalPanjang, sekarang, waktuSlot } from "../waktu";
import { catatanSesiSchema } from "../validasi";

export const PESAN_AKSES_CASE_NOTES = "Anda tidak memiliki akses ke case notes ini.";
export const PESAN_KATA_SANDI_SALAH = "Kata sandi salah.";
export const PESAN_VERIFIKASI_KEDALUWARSA = "Verifikasi sudah kedaluwarsa. Masukkan kata sandi khusus lagi.";
const MASA_BERLAKU_TOKEN_DETIK = 15 * 60;

/**
 * Konselor yang menangani = memiliki minimal satu janji temu klien pada slot miliknya dengan
 * status aktif atau pernah aktif (Diterima, Dijadwalkan ulang, Dibatalkan).
 */
export async function konselorMenangani(konselorId: string, mahasiswaId: string): Promise<boolean> {
  const jumlah = await prisma.janjiTemu.count({
    where: { mahasiswaId, slot: { konselorId }, status: { in: [...STATUS_PERNAH_AKTIF] } },
  });
  return jumlah > 0;
}

/** Daftar klien yang pernah atau sedang ditangani Konselor (A-54). */
export async function daftarKlien(konselorId: string) {
  const klien = await prisma.pengguna.findMany({
    where: {
      peran: "MAHASISWA",
      janjiTemu: { some: { slot: { konselorId }, status: { in: [...STATUS_PERNAH_AKTIF] } } },
    },
    select: { id: true, namaLengkap: true, programStudi: true, _count: { select: { caseNoteKlien: { where: { konselorId } } } } },
    orderBy: { namaLengkap: "asc" },
  });
  return klien.map((k) => ({ id: k.id, namaLengkap: k.namaLengkap, programStudi: k.programStudi, jumlahCatatan: k._count.caseNoteKlien }));
}

/** Identitas klien untuk judul halaman; null bila Konselor bukan Konselor yang menangani. */
export async function klienUntukKonselor(konselorId: string, mahasiswaId: string) {
  if (!(await konselorMenangani(konselorId, mahasiswaId))) return null;
  return prisma.pengguna.findUnique({ where: { id: mahasiswaId }, select: { id: true, namaLengkap: true, programStudi: true } });
}

// --- Token verifikasi kata sandi khusus (A-53) ---------------------------------------------

function tanda(data: string) {
  const kunci = process.env.SESSION_SECRET?.trim() || "kunci-pengembangan-lokal-ganti-melalui-env";
  return createHmac("sha256", `case-notes:${kunci}`).update(data).digest("base64url");
}

export function buatTokenCaseNotes(konselorId: string, mahasiswaId: string): string {
  const data = Buffer.from(
    JSON.stringify({ k: konselorId, m: mahasiswaId, exp: Math.floor(Date.now() / 1000) + MASA_BERLAKU_TOKEN_DETIK }),
  ).toString("base64url");
  return `${data}.${tanda(data)}`;
}

export function tokenCaseNotesBerlaku(token: string, konselorId: string, mahasiswaId: string): boolean {
  const [data, tt] = token.split(".");
  if (!data || !tt) return false;
  const a = Buffer.from(tanda(data));
  const b = Buffer.from(tt);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try {
    const isi = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as { k: string; m: string; exp: number };
    return isi.k === konselorId && isi.m === mahasiswaId && isi.exp >= Date.now() / 1000;
  } catch {
    return false;
  }
}

// --- Data case notes -------------------------------------------------------------------------

export type CatatanRiwayat = { id: string; tanggalSesi: string; labelTanggal: string; isi: string };
export type SesiCatatan = { id: string; tanggal: string; jamMulai: number; jamSelesai: number; labelTanggal: string; label: string };
export type IsiCaseNotes = { riwayat: CatatanRiwayat[]; sesi: SesiCatatan[]; sesiAwalId: string | null };

/** FR-34: riwayat milik Konselor ini untuk klien, terurut tanggal sesi lalu waktu simpan (A-58). */
async function riwayat(konselorId: string, mahasiswaId: string): Promise<CatatanRiwayat[]> {
  const catatan = await prisma.caseNote.findMany({
    where: { konselorId, mahasiswaId },
    orderBy: [{ tanggalSesi: "asc" }, { dibuatPada: "asc" }],
    select: { id: true, tanggalSesi: true, isi: true },
  });
  return catatan.map((c) => ({ ...c, labelTanggal: formatTanggalPanjang(c.tanggalSesi) }));
}

/** Janji temu aktif yang bisa diberi catatan (A-55); pilihan awal = sesi terdekat. */
async function sesiUntukCatatan(konselorId: string, mahasiswaId: string) {
  const daftar = await prisma.janjiTemu.findMany({
    where: { mahasiswaId, slot: { konselorId }, status: { in: [...STATUS_AKTIF] } },
    select: { id: true, slot: { select: { tanggal: true, jamMulai: true, jamSelesai: true } } },
  });
  const sesi = daftar
    .map((j) => ({
      id: j.id,
      tanggal: j.slot.tanggal,
      jamMulai: j.slot.jamMulai,
      jamSelesai: j.slot.jamSelesai,
      labelTanggal: formatTanggalPanjang(j.slot.tanggal),
      label: `${formatTanggalPanjang(j.slot.tanggal)} · ${formatRentangJam(j.slot.jamMulai, j.slot.jamSelesai)}`,
    }))
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.jamMulai - b.jamMulai);
  const kini = sekarang();
  const akanDatang = sesi.find((s) => waktuSlot(s.tanggal, s.jamSelesai) >= kini);
  const sesiAwalId = akanDatang?.id ?? sesi[sesi.length - 1]?.id ?? null;
  return { sesi, sesiAwalId };
}

async function isiCaseNotes(konselorId: string, mahasiswaId: string): Promise<IsiCaseNotes> {
  const [r, s] = await Promise.all([riwayat(konselorId, mahasiswaId), sesiUntukCatatan(konselorId, mahasiswaId)]);
  return { riwayat: r, ...s };
}

export type HasilBuka =
  | ({ ok: true; token: string } & IsiCaseNotes)
  | { ok: false; pesan: string; aksesDitolak?: boolean };

/**
 * FR-31, FR-32: hak akses diperiksa lebih dulu (A-59), lalu kata sandi khusus dibandingkan
 * dengan kataSandiKhususHash. Isi case notes hanya dikembalikan bila keduanya lolos.
 */
export async function bukaCaseNotes(konselorId: string, mahasiswaId: string, kataSandiKhusus: string): Promise<HasilBuka> {
  if (!(await konselorMenangani(konselorId, mahasiswaId))) {
    return { ok: false, pesan: PESAN_AKSES_CASE_NOTES, aksesDitolak: true };
  }
  const konselor = await prisma.pengguna.findUnique({ where: { id: konselorId }, select: { kataSandiKhususHash: true } });
  const cocok =
    !!konselor?.kataSandiKhususHash &&
    typeof kataSandiKhusus === "string" &&
    kataSandiKhusus.length > 0 &&
    kataSandiKhusus.length <= 200 &&
    (await bcrypt.compare(kataSandiKhusus, konselor.kataSandiKhususHash));
  if (!cocok) return { ok: false, pesan: PESAN_KATA_SANDI_SALAH };
  return { ok: true, token: buatTokenCaseNotes(konselorId, mahasiswaId), ...(await isiCaseNotes(konselorId, mahasiswaId)) };
}

export type HasilSimpan =
  | ({ ok: true } & IsiCaseNotes)
  | { ok: false; pesan: string; galatIsi?: string; perluVerifikasi?: boolean };

/** FR-33: simpan catatan untuk janji temu aktif klien yang ditangani; tanggal sesi disalin (A-68). */
export async function simpanCaseNote(
  konselorId: string,
  mahasiswaId: string,
  token: string,
  janjiTemuId: string,
  isi: string,
): Promise<HasilSimpan> {
  if (!(await konselorMenangani(konselorId, mahasiswaId))) return { ok: false, pesan: PESAN_AKSES_CASE_NOTES, perluVerifikasi: true };
  if (!tokenCaseNotesBerlaku(token, konselorId, mahasiswaId)) {
    return { ok: false, pesan: PESAN_VERIFIKASI_KEDALUWARSA, perluVerifikasi: true };
  }
  const hasil = catatanSesiSchema.safeParse({ isi });
  if (!hasil.success) return { ok: false, pesan: "Catatan belum bisa disimpan.", galatIsi: hasil.error.issues[0]?.message };

  const jt = await prisma.janjiTemu.findUnique({
    where: { id: janjiTemuId },
    select: { mahasiswaId: true, status: true, slot: { select: { tanggal: true, konselorId: true } } },
  });
  if (!jt || jt.mahasiswaId !== mahasiswaId || jt.slot.konselorId !== konselorId || !(STATUS_AKTIF as readonly string[]).includes(jt.status)) {
    return { ok: false, pesan: "Sesi yang dipilih tidak valid. Pilih janji temu aktif klien ini." };
  }
  await prisma.caseNote.create({
    data: { janjiTemuId, konselorId, mahasiswaId, tanggalSesi: jt.slot.tanggal, isi: hasil.data.isi },
  });
  return { ok: true, ...(await isiCaseNotes(konselorId, mahasiswaId)) };
}
