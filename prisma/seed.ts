/**
 * Seed data awal Sistem Layanan Konseling Kampus.
 *
 * Isi data mengikuti data uji Subbab 3.2 SRS, wireframe docs/gambar/, dan
 * docs/model-data.md Bagian 7. Daftar lengkap akun dan skenario ada di README.md.
 *
 * PERHATIAN: skrip ini MENGOSONGKAN semua tabel lalu mengisinya ulang, sehingga
 * bisa dijalankan berkali-kali untuk mengembalikan basis data ke keadaan awal pengujian.
 *
 * Jalankan: npm run seed
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  STATUS_MENEMPATI_SLOT,
  jamKeMenit,
  type Peran,
  type StatusJanjiTemu,
  type StatusSlot,
  type TingkatUrgensi,
} from "../src/lib/domain";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" }),
});

// ---------------------------------------------------------------------------
// Kata sandi uji (didokumentasikan di README.md).
// Sesuai asumsi A-52, kata sandi khusus Case Notes disimpan di kolom terpisah
// tetapi nilainya sama dengan kata sandi masuk. Ubah konstanta di bawah bila
// tim memutuskan kata sandi khusus harus berbeda.
// ---------------------------------------------------------------------------
const KATA_SANDI_MASUK = "password123";
const KATA_SANDI_KHUSUS_CASE_NOTES = "password123";

type DataPengguna = {
  kunci: string;
  namaPengguna: string;
  peran: Peran;
  namaLengkap: string;
  programStudi: string | null;
};

const PENGGUNA: DataPengguna[] = [
  { kunci: "M1", namaPengguna: "m1", peran: "MAHASISWA", namaLengkap: "Mahasiswa M1", programStudi: "Informatika" },
  { kunci: "M2", namaPengguna: "m2", peran: "MAHASISWA", namaLengkap: "Mahasiswa M2", programStudi: "Teknik Sipil" },
  { kunci: "M3", namaPengguna: "m3", peran: "MAHASISWA", namaLengkap: "Mahasiswa M3", programStudi: "Psikologi" },
  { kunci: "K1", namaPengguna: "k1", peran: "KONSELOR", namaLengkap: "Konselor K1", programStudi: null },
  { kunci: "K2", namaPengguna: "k2", peran: "KONSELOR", namaLengkap: "Konselor K2", programStudi: null },
];

type DataSlot = {
  kunci: string;
  konselor: "K1" | "K2";
  tanggal: string;
  mulai: string;
  selesai: string;
  status: StatusSlot;
};

// Semua tanggal dan jam dalam WIB (A-10).
const SLOT: DataSlot[] = [
  // --- Konselor K1 ---
  { kunci: "K1-03-1000", konselor: "K1", tanggal: "2026-12-03", mulai: "10.00", selesai: "11.00", status: "TERPESAN" },
  { kunci: "K1-10-0900", konselor: "K1", tanggal: "2026-12-10", mulai: "09.00", selesai: "10.00", status: "TERSEDIA" },
  { kunci: "K1-10-1000", konselor: "K1", tanggal: "2026-12-10", mulai: "10.00", selesai: "11.00", status: "TERPESAN" },
  { kunci: "K1-11-0900", konselor: "K1", tanggal: "2026-12-11", mulai: "09.00", selesai: "10.00", status: "TERSEDIA" },
  { kunci: "K1-11-1100", konselor: "K1", tanggal: "2026-12-11", mulai: "11.00", selesai: "12.00", status: "DITUTUP" },
  { kunci: "K1-11-1300", konselor: "K1", tanggal: "2026-12-11", mulai: "13.00", selesai: "14.00", status: "TERPESAN" },
  { kunci: "K1-11-1500", konselor: "K1", tanggal: "2026-12-11", mulai: "15.00", selesai: "16.00", status: "TERPESAN" },
  { kunci: "K1-14-1000", konselor: "K1", tanggal: "2026-12-14", mulai: "10.00", selesai: "11.00", status: "TERPESAN" },
  { kunci: "K1-14-1300", konselor: "K1", tanggal: "2026-12-14", mulai: "13.00", selesai: "14.00", status: "TERPESAN" },
  { kunci: "K1-14-1500", konselor: "K1", tanggal: "2026-12-14", mulai: "15.00", selesai: "16.00", status: "TERSEDIA" },
  { kunci: "K1-15-0900", konselor: "K1", tanggal: "2026-12-15", mulai: "09.00", selesai: "10.00", status: "TERSEDIA" },
  // --- Konselor K2 ---
  { kunci: "K2-10-1300", konselor: "K2", tanggal: "2026-12-10", mulai: "13.00", selesai: "14.00", status: "TERSEDIA" },
  { kunci: "K2-11-1500", konselor: "K2", tanggal: "2026-12-11", mulai: "15.00", selesai: "16.00", status: "TERSEDIA" },
  { kunci: "K2-15-1300", konselor: "K2", tanggal: "2026-12-15", mulai: "13.00", selesai: "14.00", status: "TERPESAN" },
];

type DataJanjiTemu = {
  kunci: string;
  mahasiswa: "M1" | "M2" | "M3";
  slot: string;
  ringkasanMasalah: string;
  riwayatKonseling: string | null;
  tingkatUrgensi: TingkatUrgensi;
  status: StatusJanjiTemu;
  /** Waktu pengajuan dikirim (WIB). */
  diajukanPada: string;
};

const JANJI_TEMU: DataJanjiTemu[] = [
  // Sesi lampau yang sudah punya case notes (AC-34.1).
  {
    kunci: "JT-M1-03DES", mahasiswa: "M1", slot: "K1-03-1000",
    ringkasanMasalah: "Kesulitan mengatur stres akademik",
    riwayatKonseling: null, tingkatUrgensi: "REGULER", status: "DITERIMA",
    diajukanPada: "2026-12-01T08:00:00+07:00",
  },
  // Janji temu aktif utama untuk AC-07, AC-22 s.d. AC-30, AC-33.
  {
    kunci: "JT-M1-10DES", mahasiswa: "M1", slot: "K1-10-1000",
    ringkasanMasalah: "Kesulitan mengatur stres akademik",
    riwayatKonseling: "Pernah konseling 1 kali pada semester lalu", tingkatUrgensi: "REGULER", status: "DITERIMA",
    diajukanPada: "2026-12-04T09:00:00+07:00",
  },
  // Janji temu aktif hari Senin untuk AC-N05.1.
  {
    kunci: "JT-M2-14DES", mahasiswa: "M2", slot: "K1-14-1000",
    ringkasanMasalah: "Kesulitan beradaptasi dengan lingkungan kampus",
    riwayatKonseling: null, tingkatUrgensi: "REGULER", status: "DITERIMA",
    diajukanPada: "2026-12-05T10:00:00+07:00",
  },
  // Pengajuan Menunggu konfirmasi pada K1 (AC-17.1, AC-18.1 s.d. AC-21.1; wireframe Gambar 5).
  {
    kunci: "P2", mahasiswa: "M2", slot: "K1-11-1300",
    ringkasanMasalah: "Kesulitan mengelola tekanan akademik menjelang ujian",
    riwayatKonseling: "Belum pernah", tingkatUrgensi: "MENDESAK", status: "MENUNGGU_KONFIRMASI",
    diajukanPada: "2026-12-07T19:00:00+07:00",
  },
  {
    kunci: "P1", mahasiswa: "M1", slot: "K1-11-1500",
    ringkasanMasalah: "Kesulitan mengatur stres akademik",
    riwayatKonseling: "Pernah konseling 1 kali pada semester lalu", tingkatUrgensi: "REGULER", status: "MENUNGGU_KONFIRMASI",
    diajukanPada: "2026-12-07T08:00:00+07:00",
  },
  {
    kunci: "P3", mahasiswa: "M3", slot: "K1-14-1300",
    ringkasanMasalah: "Sulit tidur dan kehilangan motivasi belajar",
    riwayatKonseling: null, tingkatUrgensi: "REGULER", status: "MENUNGGU_KONFIRMASI",
    diajukanPada: "2026-12-07T12:00:00+07:00",
  },
  // Satu pengajuan milik K2 (Mendesak) yang tidak boleh tampil di daftar K1 (AC-17.1).
  {
    kunci: "P4-K2", mahasiswa: "M3", slot: "K2-15-1300",
    ringkasanMasalah: "Konflik dengan teman satu kos",
    riwayatKonseling: null, tingkatUrgensi: "MENDESAK", status: "MENUNGGU_KONFIRMASI",
    diajukanPada: "2026-12-07T13:00:00+07:00",
  },
];

const CASE_NOTES = [
  {
    janjiTemu: "JT-M1-03DES",
    isi:
      "Ringkasan sesi pertama: klien menceritakan stres akademik akibat tumpukan tugas akhir semester. " +
      "Disepakati latihan manajemen waktu dan teknik relaksasi pernapasan; evaluasi pada sesi berikutnya.",
    dibuatPada: "2026-12-03T11:15:00+07:00",
  },
];

async function kosongkanSemuaTabel() {
  // Urutan mengikuti ketergantungan relasi (onDelete: Restrict).
  await prisma.notifikasi.deleteMany();
  await prisma.caseNote.deleteMany();
  await prisma.janjiTemu.deleteMany();
  await prisma.slot.deleteMany();
  await prisma.pengguna.deleteMany();
}

async function main() {
  console.log("Mengosongkan tabel ...");
  await kosongkanSemuaTabel();

  const hashMasuk = await bcrypt.hash(KATA_SANDI_MASUK, 10);
  const hashKhusus = await bcrypt.hash(KATA_SANDI_KHUSUS_CASE_NOTES, 10);

  const idPengguna = new Map<string, string>();
  for (const p of PENGGUNA) {
    const dibuat = await prisma.pengguna.create({
      data: {
        namaPengguna: p.namaPengguna,
        kataSandiHash: hashMasuk,
        peran: p.peran,
        namaLengkap: p.namaLengkap,
        programStudi: p.programStudi,
        kataSandiKhususHash: p.peran === "KONSELOR" ? hashKhusus : null,
      },
    });
    idPengguna.set(p.kunci, dibuat.id);
  }

  const idSlot = new Map<string, string>();
  const slotPerKunci = new Map(SLOT.map((s) => [s.kunci, s]));
  for (const s of SLOT) {
    const dibuat = await prisma.slot.create({
      data: {
        konselorId: idPengguna.get(s.konselor)!,
        tanggal: s.tanggal,
        jamMulai: jamKeMenit(s.mulai),
        jamSelesai: jamKeMenit(s.selesai),
        status: s.status,
      },
    });
    idSlot.set(s.kunci, dibuat.id);
  }

  const idJanjiTemu = new Map<string, string>();
  for (const j of JANJI_TEMU) {
    const mahasiswa = PENGGUNA.find((p) => p.kunci === j.mahasiswa)!;
    const slotId = idSlot.get(j.slot)!;
    const menempati = STATUS_MENEMPATI_SLOT.includes(j.status);
    // Sesi yang sudah lewat tidak perlu pengingat lagi.
    const sesiLampau = slotPerKunci.get(j.slot)!.tanggal < "2026-12-08";
    const diajukanPada = new Date(j.diajukanPada);
    const dibuat = await prisma.janjiTemu.create({
      data: {
        mahasiswaId: idPengguna.get(j.mahasiswa)!,
        slotId,
        slotTerisiId: menempati ? slotId : null,
        nama: mahasiswa.namaLengkap,
        programStudi: mahasiswa.programStudi!,
        ringkasanMasalah: j.ringkasanMasalah,
        riwayatKonseling: j.riwayatKonseling,
        tingkatUrgensi: j.tingkatUrgensi,
        persetujuanLayanan: true,
        persetujuanPada: diajukanPada,
        status: j.status,
        pengingatH1Terkirim: sesiLampau,
        pengingat30MenitTerkirim: sesiLampau,
        dibuatPada: diajukanPada,
      },
    });
    idJanjiTemu.set(j.kunci, dibuat.id);
  }

  for (const c of CASE_NOTES) {
    const jt = JANJI_TEMU.find((j) => j.kunci === c.janjiTemu)!;
    const slot = slotPerKunci.get(jt.slot)!;
    await prisma.caseNote.create({
      data: {
        janjiTemuId: idJanjiTemu.get(c.janjiTemu)!,
        konselorId: idPengguna.get(slot.konselor)!,
        mahasiswaId: idPengguna.get(jt.mahasiswa)!,
        tanggalSesi: slot.tanggal,
        isi: c.isi,
        dibuatPada: new Date(c.dibuatPada),
      },
    });
  }

  await periksaKonsistensi();

  const [jPengguna, jSlot, jJanjiTemu, jCaseNote, jNotifikasi] = await Promise.all([
    prisma.pengguna.count(),
    prisma.slot.count(),
    prisma.janjiTemu.count(),
    prisma.caseNote.count(),
    prisma.notifikasi.count(),
  ]);
  console.log(
    `Seed selesai: ${jPengguna} pengguna, ${jSlot} slot, ${jJanjiTemu} janji temu, ` +
      `${jCaseNote} case notes, ${jNotifikasi} notifikasi.`,
  );
  console.log("Akun uji (nama pengguna / kata sandi masuk):");
  for (const p of PENGGUNA) {
    const khusus = p.peran === "KONSELOR" ? ` / kata sandi khusus Case Notes: ${KATA_SANDI_KHUSUS_CASE_NOTES}` : "";
    console.log(`  ${p.namaLengkap.padEnd(13)} ${p.namaPengguna} / ${KATA_SANDI_MASUK}${khusus}`);
  }
}

/**
 * Aturan konsistensi model-data.md Bagian 5.3:
 * Slot TERPESAN jika dan hanya jika tepat satu janji temu menempatinya.
 */
async function periksaKonsistensi() {
  const semuaSlot = await prisma.slot.findMany({ include: { janjiTemuTerisi: true } });
  const pelanggaran = semuaSlot.filter(
    (s) => (s.status === "TERPESAN") !== (s.janjiTemuTerisi !== null),
  );
  if (pelanggaran.length > 0) {
    throw new Error(
      `Data seed tidak konsisten pada slot: ${pelanggaran.map((s) => `${s.tanggal} ${s.jamMulai}`).join(", ")}`,
    );
  }
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
