/**
 * Skema validasi Zod yang dipakai di sisi klien dan server (asumsi A-30).
 */
import { z } from "zod";
import { TINGKAT_URGENSI } from "./domain";

export const WAJIB_DIISI = "Wajib diisi";

const teksWajib = (maks: number) =>
  z
    .string({ error: WAJIB_DIISI })
    .trim()
    .min(1, { error: WAJIB_DIISI })
    .max(maks, { error: `Maksimal ${maks} karakter` });

/** Formulir pendaftaran: tepat lima isian (FR-10, FR-11, A-28, A-29). */
export const formulirPendaftaranSchema = z.object({
  nama: teksWajib(100),
  programStudi: teksWajib(100),
  ringkasanMasalah: teksWajib(1000),
  riwayatKonseling: z
    .string()
    .trim()
    .max(1000, { error: "Maksimal 1000 karakter" })
    .optional()
    .transform((v) => (v ? v : null)),
  tingkatUrgensi: z.enum(TINGKAT_URGENSI, { error: WAJIB_DIISI }),
});

export type IsianFormulir = z.input<typeof formulirPendaftaranSchema>;
export type GalatIsian = Partial<Record<keyof IsianFormulir, string>>;

export const persetujuanLayananSchema = z.literal(true, {
  error: "Persetujuan layanan wajib dicentang",
});

/** Isian "Tambah Slot" (FR-04). Jam ditulis "13.00" atau "13:00". */
export const tambahSlotSchema = z.object({
  tanggal: z.string().trim().min(1, { error: WAJIB_DIISI }),
  jamMulai: z
    .string()
    .trim()
    .min(1, { error: WAJIB_DIISI })
    .regex(/^([01]?\d|2[0-3])[.:][0-5]\d$/, { error: "Gunakan format jam seperti 13.00" }),
  jamSelesai: z
    .string()
    .trim()
    .min(1, { error: WAJIB_DIISI })
    .regex(/^([01]?\d|2[0-3])[.:][0-5]\d$/, { error: "Gunakan format jam seperti 14.00" }),
});

export type IsianSlot = z.input<typeof tambahSlotSchema>;

export const masukSchema = z.object({
  namaPengguna: z.string().trim().toLowerCase().min(1).max(50),
  kataSandi: z.string().min(1).max(200),
});

/** Pesan galat pertama untuk setiap isian. */
export function galatPerIsian<T extends string>(error: z.ZodError): Partial<Record<T, string>> {
  const hasil: Partial<Record<T, string>> = {};
  for (const isu of error.issues) {
    const kunci = isu.path[0] as T | undefined;
    if (kunci && !hasil[kunci]) hasil[kunci] = isu.message;
  }
  return hasil;
}

/** Isi catatan sesi (FR-33, A-56). */
export const catatanSesiSchema = z.object({
  isi: teksWajib(5000),
});
