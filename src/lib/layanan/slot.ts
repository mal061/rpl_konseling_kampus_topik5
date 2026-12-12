/**
 * Pengelolaan slot ketersediaan (UC-02: FR-03 s.d. FR-07; model-data.md 5.2–5.3)
 * dan daftar slot untuk Mahasiswa (UC-03: FR-08).
 */
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "../prisma";
import { jamKeMenit } from "../domain";
import { sekarang, tambahHari, tanggalValid, tanggalWIB, waktuSlot } from "../waktu";
import { galatPerIsian, tambahSlotSchema, type IsianSlot } from "../validasi";

export const PESAN_SLOT_BENTROK = "Slot bentrok dengan jadwal yang sudah ada.";
export const PESAN_JAM_TIDAK_URUT = "Jam selesai harus setelah jam mulai.";
export const PESAN_SLOT_LEWAT = "Waktu slot sudah lewat.";

export type HasilTambahSlot =
  | { ok: true; tanggal: string }
  | { ok: false; pesan?: string; galat?: Partial<Record<keyof IsianSlot, string>> };

/** FR-04, FR-05. */
export async function tambahSlot(konselorId: string, isian: IsianSlot): Promise<HasilTambahSlot> {
  const hasil = tambahSlotSchema.safeParse(isian);
  if (!hasil.success) return { ok: false, galat: galatPerIsian<keyof IsianSlot>(hasil.error) };

  const { tanggal } = hasil.data;
  if (!tanggalValid(tanggal)) return { ok: false, galat: { tanggal: "Tanggal tidak valid" } };
  const jamMulai = jamKeMenit(hasil.data.jamMulai);
  const jamSelesai = jamKeMenit(hasil.data.jamSelesai);
  if (jamSelesai <= jamMulai) return { ok: false, pesan: PESAN_JAM_TIDAK_URUT };
  if (waktuSlot(tanggal, jamMulai) <= sekarang()) return { ok: false, pesan: PESAN_SLOT_LEWAT };

  try {
    return await prisma.$transaction(async (tx) => {
      // Bentrok: rentang tumpang tindih dengan slot mana pun milik Konselor yang sama
      // pada tanggal yang sama, termasuk slot Ditutup (A-18, A-19).
      const bentrok = await tx.slot.findFirst({
        where: { konselorId, tanggal, jamMulai: { lt: jamSelesai }, jamSelesai: { gt: jamMulai } },
        select: { id: true },
      });
      if (bentrok) return { ok: false, pesan: PESAN_SLOT_BENTROK } as const;
      await tx.slot.create({ data: { konselorId, tanggal, jamMulai, jamSelesai, status: "TERSEDIA" } });
      return { ok: true, tanggal } as const;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, pesan: PESAN_SLOT_BENTROK };
    }
    throw error;
  }
}

/** FR-06: hanya slot Tersedia milik Konselor sendiri yang bisa ditutup. */
export async function tutupSlot(konselorId: string, slotId: string): Promise<{ ok: boolean; pesan?: string }> {
  const hasil = await prisma.slot.updateMany({
    where: { id: slotId, konselorId, status: "TERSEDIA" },
    data: { status: "DITUTUP" },
  });
  return hasil.count === 1 ? { ok: true } : { ok: false, pesan: "Slot ini tidak dapat ditutup." };
}

/** FR-03: slot milik Konselor pada satu tanggal, beserta janji temu yang menempatinya. */
export function slotKonselorPadaTanggal(konselorId: string, tanggal: string) {
  return prisma.slot.findMany({
    where: { konselorId, tanggal },
    orderBy: { jamMulai: "asc" },
    include: {
      janjiTemuTerisi: {
        select: { id: true, status: true, mahasiswa: { select: { namaLengkap: true } } },
      },
    },
  });
}

/** Tanggal-tanggal dalam rentang yang memiliki slot milik Konselor (penanda titik di kalender). */
export async function tanggalBerslot(konselorId: string, dari: string, sampai: string): Promise<Set<string>> {
  const slot = await prisma.slot.findMany({
    where: { konselorId, tanggal: { gte: dari, lte: sampai } },
    select: { tanggal: true },
    distinct: ["tanggal"],
  });
  return new Set(slot.map((s) => s.tanggal));
}

/** Rentang tanggal yang ditampilkan pada Pilih Slot: 14 hari mulai hari ini (A-24). */
export function rentangTanggalPilihSlot(): string[] {
  const hariIni = tanggalWIB(sekarang());
  return Array.from({ length: 14 }, (_, i) => tambahHari(hariIni, i));
}

export type SlotTersedia = {
  id: string;
  tanggal: string;
  jamMulai: number;
  jamSelesai: number;
  namaKonselor: string;
};

/**
 * FR-08: hanya slot Tersedia yang jam mulainya belum lewat (A-25), diurutkan
 * menurut tanggal, jam mulai, lalu nama Konselor (A-26).
 */
export async function slotTersediaDalamRentang(dari: string, sampai: string): Promise<SlotTersedia[]> {
  const waktuSekarang = sekarang();
  const slot = await prisma.slot.findMany({
    where: { status: "TERSEDIA", tanggal: { gte: dari, lte: sampai } },
    select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true, konselor: { select: { namaLengkap: true } } },
  });
  return slot
    .filter((s) => waktuSlot(s.tanggal, s.jamMulai) > waktuSekarang)
    .map((s) => ({ id: s.id, tanggal: s.tanggal, jamMulai: s.jamMulai, jamSelesai: s.jamSelesai, namaKonselor: s.konselor.namaLengkap }))
    .sort(
      (a, b) =>
        a.tanggal.localeCompare(b.tanggal) || a.jamMulai - b.jamMulai || a.namaKonselor.localeCompare(b.namaKonselor),
    );
}

/** Slot yang masih bisa dipesan (FR-09), atau null. */
export async function slotBisaDipesan(slotId: string) {
  const slot = await prisma.slot.findUnique({
    where: { id: slotId },
    select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true, status: true, konselor: { select: { namaLengkap: true } } },
  });
  if (!slot) return { slot: null, alasan: "tidak-ditemukan" as const };
  if (slot.status !== "TERSEDIA") return { slot, alasan: "slot-terisi" as const };
  if (waktuSlot(slot.tanggal, slot.jamMulai) <= sekarang()) return { slot, alasan: "slot-lewat" as const };
  return { slot, alasan: null };
}
