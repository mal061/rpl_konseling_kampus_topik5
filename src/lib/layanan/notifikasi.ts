/**
 * Notifikasi in-app: perubahan status (FR-26) dan pengingat H-1 / 30 menit
 * (FR-28 s.d. FR-30, NFR-04). Aturan: model-data.md 4.4 dan 5.6.
 */
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "../prisma";
import { LABEL_STATUS_JANJI_TEMU, STATUS_AKTIF, menitKeJam, type StatusJanjiTemu } from "../domain";
import { formatRentangJam, formatTanggalPanjang, formatTanggalPendek, sekarang, tambahHari, waktuSlot } from "../waktu";

type JadwalSesi = { tanggal: string; jamMulai: number; jamSelesai: number };

type DataNotifikasiStatus = {
  janjiTemuId: string;
  mahasiswaId: string;
  statusBaru: StatusJanjiTemu;
  namaKonselor: string;
  /** Jadwal yang berlaku setelah perubahan (jadwal baru untuk Dijadwalkan ulang). */
  jadwal: JadwalSesi;
  /** Jadwal lama, hanya untuk Dijadwalkan ulang. */
  jadwalLama?: JadwalSesi;
};

const teksJadwal = (j: JadwalSesi) => `${formatTanggalPanjang(j.tanggal)}, ${formatRentangJam(j.jamMulai, j.jamSelesai)}`;

/** Notifikasi perubahan status untuk Mahasiswa: status baru, tanggal, dan jam sesi (FR-26, A-46). */
export async function buatNotifikasiPerubahanStatus(tx: Prisma.TransactionClient, data: DataNotifikasiStatus) {
  const label = LABEL_STATUS_JANJI_TEMU[data.statusBaru];
  const isi = data.jadwalLama
    ? `Janji temu ${teksJadwal(data.jadwalLama)} dengan ${data.namaKonselor} dijadwalkan ulang ke ` +
      `${teksJadwal(data.jadwal)}. Status: ${label}.`
    : `Janji temu ${teksJadwal(data.jadwal)} dengan ${data.namaKonselor} berstatus ${label}.`;
  await tx.notifikasi.create({
    data: {
      penerimaId: data.mahasiswaId,
      janjiTemuId: data.janjiTemuId,
      jenis: "PERUBAHAN_STATUS",
      statusBaru: data.statusBaru,
      judul: "Status berubah",
      isi,
      tanggalSesi: data.jadwal.tanggal,
      jamMulaiSesi: data.jadwal.jamMulai,
      tampilPada: sekarang(),
    },
  });
}

/** Notifikasi milik seorang pengguna, terbaru di atas (A-47). */
export function daftarNotifikasi(penggunaId: string) {
  return prisma.notifikasi.findMany({
    where: { penerimaId: penggunaId },
    orderBy: [{ tampilPada: "desc" }, { id: "desc" }],
    select: { id: true, judul: true, isi: true, jenis: true, tampilPada: true },
  });
}

/** Waktu pemicu pengingat (model-data.md 5.6). */
export function waktuPemicuPengingat(jadwal: { tanggal: string; jamMulai: number }) {
  const mulai = waktuSlot(jadwal.tanggal, jadwal.jamMulai);
  return {
    mulai,
    h1: waktuSlot(tambahHari(jadwal.tanggal, -1), 0), // pukul 00.00 pada H-1
    tigaPuluhMenit: new Date(mulai.getTime() - 30 * 60_000),
  };
}

/**
 * Pemeriksaan pengingat secara lazy (A-11). Dipanggil setiap kali panel notifikasi dimuat.
 * - Hanya janji temu aktif (Diterima / Dijadwalkan ulang) yang sesinya belum dimulai (FR-30, A-13).
 * - Penanda pengingatH1Terkirim / pengingat30MenitTerkirim diubah secara atomik dengan
 *   syarat slotId masih sama, sehingga pengingat tidak dibuat ganda dan jadwal lama
 *   yang sudah dipindah tidak menghasilkan pengingat (AC-28.2).
 * Mengembalikan jumlah baris notifikasi yang dibuat.
 */
export async function prosesPengingat(): Promise<number> {
  const kini = sekarang();
  const kandidat = await prisma.janjiTemu.findMany({
    where: {
      status: { in: [...STATUS_AKTIF] },
      OR: [{ pengingatH1Terkirim: false }, { pengingat30MenitTerkirim: false }],
    },
    select: {
      id: true,
      slotId: true,
      mahasiswaId: true,
      pengingatH1Terkirim: true,
      pengingat30MenitTerkirim: true,
      mahasiswa: { select: { namaLengkap: true } },
      slot: { select: { tanggal: true, jamMulai: true, konselorId: true, konselor: { select: { namaLengkap: true } } } },
    },
  });

  let dibuat = 0;
  for (const j of kandidat) {
    const pemicu = waktuPemicuPengingat(j.slot);
    if (kini >= pemicu.mulai) continue; // sesi sudah dimulai: tidak ada pengingat lagi

    const jenisJatuhTempo: ("PENGINGAT_H1" | "PENGINGAT_30_MENIT")[] = [];
    if (!j.pengingatH1Terkirim && kini >= pemicu.h1) jenisJatuhTempo.push("PENGINGAT_H1");
    if (!j.pengingat30MenitTerkirim && kini >= pemicu.tigaPuluhMenit) jenisJatuhTempo.push("PENGINGAT_30_MENIT");

    for (const jenis of jenisJatuhTempo) {
      const berhasil = await prisma.$transaction(async (tx) => {
        const kunci = await tx.janjiTemu.updateMany({
          where: {
            id: j.id,
            slotId: j.slotId,
            status: { in: [...STATUS_AKTIF] },
            ...(jenis === "PENGINGAT_H1" ? { pengingatH1Terkirim: false } : { pengingat30MenitTerkirim: false }),
          },
          data: jenis === "PENGINGAT_H1" ? { pengingatH1Terkirim: true } : { pengingat30MenitTerkirim: true },
        });
        if (kunci.count !== 1) return false;

        const jam = menitKeJam(j.slot.jamMulai);
        const hari = formatTanggalPendek(j.slot.tanggal);
        const judul = jenis === "PENGINGAT_H1" ? "Pengingat H-1" : "Pengingat 30 menit";
        const isiUntuk = (lawan: string) =>
          jenis === "PENGINGAT_H1"
            ? `Sesi ${hari}, ${jam} dengan ${lawan}`
            : `Sesi ${hari} pukul ${jam} dengan ${lawan} dimulai 30 menit lagi`;
        const dasar = { janjiTemuId: j.id, jenis, judul, tanggalSesi: j.slot.tanggal, jamMulaiSesi: j.slot.jamMulai, tampilPada: kini };
        await tx.notifikasi.createMany({
          data: [
            { ...dasar, penerimaId: j.mahasiswaId, isi: isiUntuk(j.slot.konselor.namaLengkap) },
            { ...dasar, penerimaId: j.slot.konselorId, isi: isiUntuk(j.mahasiswa.namaLengkap) },
          ],
        });
        return true;
      });
      if (berhasil) dibuat += 2;
    }
  }
  return dibuat;
}
