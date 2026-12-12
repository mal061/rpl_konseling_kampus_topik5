/**
 * Pemesanan janji temu (UC-03 s.d. UC-05: FR-14 s.d. FR-16) dan penyaringan
 * pengajuan (UC-06: FR-17 s.d. FR-21). Aturan transisi: model-data.md 5.3–5.4.
 */
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "../prisma";
import { STATUS_AKTIF, type StatusJanjiTemu, type TingkatUrgensi } from "../domain";
import { batasH2, sekarang, tanggalWIB, waktuSlot } from "../waktu";
import {
  formulirPendaftaranSchema,
  galatPerIsian,
  persetujuanLayananSchema,
  type GalatIsian,
  type IsianFormulir,
} from "../validasi";
import { buatNotifikasiPerubahanStatus } from "./notifikasi";

export const PESAN_SLOT_TERISI = "Slot sudah terisi. Silakan pilih slot lain.";
export const PESAN_SLOT_SUDAH_LEWAT = "Waktu slot sudah lewat. Silakan pilih slot lain.";
export const PESAN_AKSES_PENGAJUAN = "Anda tidak memiliki akses ke pengajuan ini.";
export const PESAN_AKSES_JANJI_TEMU = "Anda tidak memiliki akses ke janji temu ini.";
export const PESAN_SUDAH_DIPUTUSKAN = "Pengajuan ini sudah diputuskan sebelumnya.";

export type HasilPengajuan =
  | { ok: true; janjiTemuId: string }
  | { ok: false; alasan: "galat-isian"; galat: GalatIsian }
  | { ok: false; alasan: "tanpa-persetujuan" | "slot-terisi" | "slot-lewat" | "tidak-ditemukan" };

/**
 * FR-14, FR-15, FR-16. Slot diubah Tersedia → Terpesan dengan pembaruan bersyarat
 * dalam satu transaksi; constraint unik slotTerisiId menjadi pengaman kedua.
 */
export async function ajukanJanjiTemu(
  mahasiswaId: string,
  slotId: string,
  isian: IsianFormulir,
  persetujuanLayanan: unknown,
): Promise<HasilPengajuan> {
  const hasil = formulirPendaftaranSchema.safeParse(isian);
  if (!hasil.success) return { ok: false, alasan: "galat-isian", galat: galatPerIsian(hasil.error) };
  if (!persetujuanLayananSchema.safeParse(persetujuanLayanan).success) {
    return { ok: false, alasan: "tanpa-persetujuan" };
  }
  const data = hasil.data;
  const waktuKirim = sekarang();

  try {
    return await prisma.$transaction(async (tx): Promise<HasilPengajuan> => {
      const slot = await tx.slot.findUnique({ where: { id: slotId }, select: { tanggal: true, jamMulai: true } });
      if (!slot) return { ok: false, alasan: "tidak-ditemukan" };
      if (waktuSlot(slot.tanggal, slot.jamMulai) <= waktuKirim) return { ok: false, alasan: "slot-lewat" };

      const dipesan = await tx.slot.updateMany({
        where: { id: slotId, status: "TERSEDIA" },
        data: { status: "TERPESAN" },
      });
      if (dipesan.count !== 1) return { ok: false, alasan: "slot-terisi" };

      const janjiTemu = await tx.janjiTemu.create({
        data: {
          mahasiswaId,
          slotId,
          slotTerisiId: slotId,
          nama: data.nama,
          programStudi: data.programStudi,
          ringkasanMasalah: data.ringkasanMasalah,
          riwayatKonseling: data.riwayatKonseling,
          tingkatUrgensi: data.tingkatUrgensi,
          persetujuanLayanan: true,
          persetujuanPada: waktuKirim,
          status: "MENUNGGU_KONFIRMASI",
        },
        select: { id: true },
      });
      return { ok: true, janjiTemuId: janjiTemu.id };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, alasan: "slot-terisi" };
    }
    throw error;
  }
}

const URUTAN_URGENSI: Record<TingkatUrgensi, number> = { MENDESAK: 0, REGULER: 1 };

/** FR-17: pengajuan Menunggu konfirmasi pada slot milik Konselor; Mendesak di atas (A-34). */
export async function daftarPengajuan(konselorId: string) {
  const pengajuan = await prisma.janjiTemu.findMany({
    where: { status: "MENUNGGU_KONFIRMASI", slot: { konselorId } },
    select: {
      id: true,
      tingkatUrgensi: true,
      mahasiswa: { select: { namaLengkap: true } },
      slot: { select: { tanggal: true, jamMulai: true } },
    },
  });
  return pengajuan.sort(
    (a, b) =>
      URUTAN_URGENSI[a.tingkatUrgensi as TingkatUrgensi] - URUTAN_URGENSI[b.tingkatUrgensi as TingkatUrgensi] ||
      a.slot.tanggal.localeCompare(b.slot.tanggal) ||
      a.slot.jamMulai - b.slot.jamMulai,
  );
}

const pilihDetail = {
  id: true,
  mahasiswaId: true,
  nama: true,
  programStudi: true,
  ringkasanMasalah: true,
  riwayatKonseling: true,
  tingkatUrgensi: true,
  status: true,
  mahasiswa: { select: { namaLengkap: true } },
  slot: {
    select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true, konselorId: true, konselor: { select: { namaLengkap: true } } },
  },
} satisfies Prisma.JanjiTemuSelect;

export type DetailJanjiTemu = Prisma.JanjiTemuGetPayload<{ select: typeof pilihDetail }>;

/** FR-18 / NFR-02: detail hanya untuk Konselor pemilik slot. */
export async function detailPengajuanUntukKonselor(konselorId: string, janjiTemuId: string) {
  const janjiTemu = await prisma.janjiTemu.findUnique({ where: { id: janjiTemuId }, select: pilihDetail });
  if (!janjiTemu) return { status: "tidak-ditemukan" as const };
  if (janjiTemu.slot.konselorId !== konselorId) return { status: "ditolak" as const };
  return { status: "ok" as const, janjiTemu };
}

/** NFR-02 / UC-08 TN-1: detail janji temu hanya untuk Mahasiswa pemiliknya. */
export async function detailJanjiTemuUntukMahasiswa(mahasiswaId: string, janjiTemuId: string) {
  const janjiTemu = await prisma.janjiTemu.findUnique({ where: { id: janjiTemuId }, select: pilihDetail });
  if (!janjiTemu) return { status: "tidak-ditemukan" as const };
  if (janjiTemu.mahasiswaId !== mahasiswaId) return { status: "ditolak" as const };
  return { status: "ok" as const, janjiTemu };
}

export type Keputusan = "TERIMA" | "TOLAK";

/**
 * FR-19, FR-20, FR-21 dan notifikasi ke Mahasiswa (FR-26).
 * Terima: Menunggu konfirmasi → Diterima, slot tetap Terpesan.
 * Tolak: Menunggu konfirmasi → Ditolak, slotTerisiId = NULL, slot → Tersedia.
 */
export async function putuskanPengajuan(
  konselorId: string,
  janjiTemuId: string,
  keputusan: Keputusan,
): Promise<{ ok: true } | { ok: false; pesan: string }> {
  return prisma.$transaction(async (tx) => {
    const janjiTemu = await tx.janjiTemu.findUnique({
      where: { id: janjiTemuId },
      select: {
        mahasiswaId: true,
        slot: { select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true, konselorId: true, konselor: { select: { namaLengkap: true } } } },
      },
    });
    if (!janjiTemu || janjiTemu.slot.konselorId !== konselorId) return { ok: false, pesan: PESAN_AKSES_PENGAJUAN } as const;

    const statusBaru: StatusJanjiTemu = keputusan === "TERIMA" ? "DITERIMA" : "DITOLAK";
    const diubah = await tx.janjiTemu.updateMany({
      where: { id: janjiTemuId, status: "MENUNGGU_KONFIRMASI" },
      data: keputusan === "TERIMA" ? { status: statusBaru } : { status: statusBaru, slotTerisiId: null },
    });
    if (diubah.count !== 1) return { ok: false, pesan: PESAN_SUDAH_DIPUTUSKAN } as const;

    if (keputusan === "TOLAK") {
      await tx.slot.updateMany({ where: { id: janjiTemu.slot.id, status: "TERPESAN" }, data: { status: "TERSEDIA" } });
    }

    await buatNotifikasiPerubahanStatus(tx, {
      janjiTemuId,
      mahasiswaId: janjiTemu.mahasiswaId,
      statusBaru,
      namaKonselor: janjiTemu.slot.konselor.namaLengkap,
      jadwal: janjiTemu.slot,
    });
    return { ok: true } as const;
  });
}

export const PESAN_BATAL_H2 = "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang.";
export const PESAN_TIDAK_AKTIF = "Janji temu ini tidak aktif sehingga tidak dapat diubah.";
export const PESAN_SESI_DIMULAI = "Sesi sudah dimulai sehingga janji temu tidak dapat diubah.";
export const PESAN_SLOT_BARU_TIDAK_TERSEDIA = "Slot pilihan sudah tidak tersedia. Silakan pilih slot lain.";

const pilihJanjiTemuAktif = {
  status: true,
  mahasiswaId: true,
  slotId: true,
  slot: {
    select: { tanggal: true, jamMulai: true, jamSelesai: true, konselorId: true, konselor: { select: { namaLengkap: true } } },
  },
} satisfies Prisma.JanjiTemuSelect;

type HasilUbahJadwal = { ok: true } | { ok: false; pesan: string };

/**
 * UC-07: FR-22, FR-23, FR-25, NFR-05. Pembatalan hanya bila jam sistem belum melewati
 * batas H-2 (pukul 23.59 pada H-2). Janji temu → Dibatalkan, slot lama → Ditutup,
 * notifikasi ke Mahasiswa (FR-26).
 */
export async function batalkanJanjiTemu(konselorId: string, janjiTemuId: string): Promise<HasilUbahJadwal> {
  const kini = sekarang();
  return prisma.$transaction(async (tx): Promise<HasilUbahJadwal> => {
    const jt = await tx.janjiTemu.findUnique({ where: { id: janjiTemuId }, select: pilihJanjiTemuAktif });
    if (!jt || jt.slot.konselorId !== konselorId) return { ok: false, pesan: PESAN_AKSES_JANJI_TEMU };
    if (!statusAktif(jt.status)) return { ok: false, pesan: PESAN_TIDAK_AKTIF };
    if (kini > batasH2(jt.slot.tanggal)) return { ok: false, pesan: PESAN_BATAL_H2 };

    const diubah = await tx.janjiTemu.updateMany({
      where: { id: janjiTemuId, slotId: jt.slotId, status: { in: [...STATUS_AKTIF] } },
      data: { status: "DIBATALKAN", slotTerisiId: null },
    });
    if (diubah.count !== 1) return { ok: false, pesan: PESAN_TIDAK_AKTIF };
    await tx.slot.updateMany({ where: { id: jt.slotId, status: "TERPESAN" }, data: { status: "DITUTUP" } });

    await buatNotifikasiPerubahanStatus(tx, {
      janjiTemuId,
      mahasiswaId: jt.mahasiswaId,
      statusBaru: "DIBATALKAN",
      namaKonselor: jt.slot.konselor.namaLengkap,
      jadwal: jt.slot,
    });
    return { ok: true };
  });
}

/**
 * UC-07 Skenario Alternatif-1: FR-24, FR-25. Janji temu aktif dipindah ke slot Tersedia lain
 * milik Konselor yang sama (A-39): slot baru → Terpesan, slot lama → Ditutup, status →
 * Dijadwalkan ulang, penanda pengingat di-reset (model-data.md 5.6), notifikasi ke Mahasiswa.
 */
export async function jadwalkanUlangJanjiTemu(
  konselorId: string,
  janjiTemuId: string,
  slotBaruId: string,
): Promise<HasilUbahJadwal> {
  const kini = sekarang();
  try {
    return await prisma.$transaction(async (tx): Promise<HasilUbahJadwal> => {
      const jt = await tx.janjiTemu.findUnique({ where: { id: janjiTemuId }, select: pilihJanjiTemuAktif });
      if (!jt || jt.slot.konselorId !== konselorId) return { ok: false, pesan: PESAN_AKSES_JANJI_TEMU };
      if (!statusAktif(jt.status)) return { ok: false, pesan: PESAN_TIDAK_AKTIF };
      if (kini >= waktuSlot(jt.slot.tanggal, jt.slot.jamMulai)) return { ok: false, pesan: PESAN_SESI_DIMULAI };

      const slotBaru = await tx.slot.findUnique({
        where: { id: slotBaruId },
        select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true, konselorId: true },
      });
      if (!slotBaru || slotBaru.konselorId !== konselorId || slotBaru.id === jt.slotId) {
        return { ok: false, pesan: PESAN_SLOT_BARU_TIDAK_TERSEDIA };
      }
      if (kini >= waktuSlot(slotBaru.tanggal, slotBaru.jamMulai)) return { ok: false, pesan: PESAN_SLOT_BARU_TIDAK_TERSEDIA };

      const dipesan = await tx.slot.updateMany({
        where: { id: slotBaru.id, konselorId, status: "TERSEDIA" },
        data: { status: "TERPESAN" },
      });
      if (dipesan.count !== 1) return { ok: false, pesan: PESAN_SLOT_BARU_TIDAK_TERSEDIA };

      const dipindah = await tx.janjiTemu.updateMany({
        where: { id: janjiTemuId, slotId: jt.slotId, status: { in: [...STATUS_AKTIF] } },
        data: {
          status: "DIJADWALKAN_ULANG",
          slotSebelumnyaId: jt.slotId,
          slotId: slotBaru.id,
          slotTerisiId: slotBaru.id,
          pengingatH1Terkirim: false,
          pengingat30MenitTerkirim: false,
        },
      });
      if (dipindah.count !== 1) throw new Error("JANJI_TEMU_BERUBAH");
      await tx.slot.updateMany({ where: { id: jt.slotId, status: "TERPESAN" }, data: { status: "DITUTUP" } });

      await buatNotifikasiPerubahanStatus(tx, {
        janjiTemuId,
        mahasiswaId: jt.mahasiswaId,
        statusBaru: "DIJADWALKAN_ULANG",
        namaKonselor: jt.slot.konselor.namaLengkap,
        jadwal: slotBaru,
        jadwalLama: jt.slot,
      });
      return { ok: true };
    });
  } catch (error) {
    // Transaksi dibatalkan seluruhnya (slot baru kembali Tersedia).
    if (error instanceof Error && error.message === "JANJI_TEMU_BERUBAH") return { ok: false, pesan: PESAN_TIDAK_AKTIF };
    throw error;
  }
}

/** Pilihan slot untuk dialog Jadwalkan Ulang: slot Tersedia milik Konselor yang belum lewat. */
export async function slotPilihanJadwalUlang(konselorId: string) {
  const kini = sekarang();
  const slot = await prisma.slot.findMany({
    where: { konselorId, status: "TERSEDIA", tanggal: { gte: tanggalWIB(kini) } },
    orderBy: [{ tanggal: "asc" }, { jamMulai: "asc" }],
    select: { id: true, tanggal: true, jamMulai: true, jamSelesai: true },
  });
  return slot.filter((s) => waktuSlot(s.tanggal, s.jamMulai) > kini);
}

/**
 * FR-27: janji temu milik Mahasiswa. Urutan (A-49): yang akan datang (terdekat di atas),
 * lalu yang sudah lewat (terbaru di atas).
 */
export async function janjiTemuMahasiswa(mahasiswaId: string) {
  const daftar = await prisma.janjiTemu.findMany({
    where: { mahasiswaId },
    select: {
      id: true,
      status: true,
      slot: { select: { tanggal: true, jamMulai: true, jamSelesai: true, konselor: { select: { namaLengkap: true } } } },
    },
  });
  const kini = sekarang().getTime();
  const mulai = (j: (typeof daftar)[number]) => waktuSlot(j.slot.tanggal, j.slot.jamMulai).getTime();
  const akanDatang = daftar.filter((j) => mulai(j) >= kini).sort((a, b) => mulai(a) - mulai(b));
  const lampau = daftar.filter((j) => mulai(j) < kini).sort((a, b) => mulai(b) - mulai(a));
  return [...akanDatang, ...lampau];
}

export function statusAktif(status: string): boolean {
  return (STATUS_AKTIF as readonly string[]).includes(status);
}
