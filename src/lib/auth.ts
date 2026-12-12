/**
 * Data Access Layer untuk autentikasi dan kontrol akses per peran (FR-01, NFR-02).
 */
import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { bacaSesi } from "./sesi";
import type { Peran } from "./domain";

export type PenggunaMasuk = {
  id: string;
  namaPengguna: string;
  namaLengkap: string;
  peran: Peran;
  programStudi: string | null;
};

export const PESAN_AKSES_HALAMAN = "Anda tidak memiliki akses ke halaman ini.";

/** Pengguna yang sedang masuk, atau null. Di-cache per permintaan. */
export const penggunaSaatIni = cache(async (): Promise<PenggunaMasuk | null> => {
  const sesi = await bacaSesi();
  if (!sesi) return null;
  const pengguna = await prisma.pengguna.findUnique({
    where: { id: sesi.id },
    select: { id: true, namaPengguna: true, namaLengkap: true, peran: true, programStudi: true },
  });
  if (!pengguna || pengguna.peran !== sesi.peran) return null;
  return { ...pengguna, peran: pengguna.peran as Peran };
});

/** Halaman awal untuk setiap peran (AC-01.1, AC-01.2). */
export function halamanAwal(peran: Peran): string {
  return peran === "KONSELOR" ? "/kalender" : "/dasbor";
}

/**
 * Memastikan pengguna sudah masuk (bila belum: ke Halaman Masuk, AC-N02.1) dan
 * memeriksa apakah perannya sesuai dengan halaman (A-7).
 */
export async function aksesPeran(peran: Peran): Promise<{ pengguna: PenggunaMasuk; diizinkan: boolean }> {
  const pengguna = await penggunaSaatIni();
  if (!pengguna) redirect("/masuk");
  return { pengguna, diizinkan: pengguna.peran === peran };
}

/** Untuk Server Action: kembalikan pengguna bila perannya sesuai, selain itu null. */
export async function penggunaDenganPeran(peran: Peran): Promise<PenggunaMasuk | null> {
  const pengguna = await penggunaSaatIni();
  return pengguna && pengguna.peran === peran ? pengguna : null;
}
