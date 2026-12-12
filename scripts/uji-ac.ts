/**
 * Uji otomatis Acceptance Criteria UC-02 s.d. UC-10 pada lapisan layanan (src/lib/layanan).
 *
 * Skrip membuat basis data SQLite SEMENTARA di folder temp (prisma/dev.db tidak disentuh),
 * menjalankan `prisma db push` dan seed ke basis data itu, lalu menguji aturan bisnis
 * dengan jam simulasi Selasa, 8 Desember 2026 pukul 15.00 WIB.
 *
 * Jalankan: npm run uji
 */
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const folderUji = mkdtempSync(path.join(tmpdir(), "uji-konseling-"));
const urlUji = `file:${path.join(folderUji, "uji.db").replace(/\\/g, "/")}`;
process.env.DATABASE_URL = urlUji;
process.env.SIMULATED_NOW = "2026-12-08T15:00:00+07:00";
// Panel Mode Pengujian memakai file di folder uji, bukan .waktu-simulasi.json milik proyek.
process.env.FILE_WAKTU_SIMULASI = path.join(folderUji, "waktu-simulasi.json");

const envUji = { ...process.env, DATABASE_URL: urlUji, SIMULATED_NOW: "" };
execSync("npx prisma db push", { env: envUji, stdio: "ignore" });
execSync("npx tsx prisma/seed.ts", { env: envUji, stdio: "ignore" });

type Kasus = { nama: string; jalankan: () => Promise<void> };
const daftarKasus: Kasus[] = [];
const uji = (nama: string, jalankan: () => Promise<void>) => daftarKasus.push({ nama, jalankan });

async function main() {
  // Impor setelah DATABASE_URL disetel agar PrismaClient memakai basis data uji.
  const { prisma } = await import("../src/lib/prisma");
  const slot = await import("../src/lib/layanan/slot");
  const jt = await import("../src/lib/layanan/janji-temu");
  const { jamKeMenit } = await import("../src/lib/domain");

  const id = async (namaPengguna: string) =>
    (await prisma.pengguna.findUniqueOrThrow({ where: { namaPengguna } })).id;
  // let: seed ulang (UC-07 s.d. UC-10) membuat ulang pengguna dengan id baru.
  let [K1, K2, M1, M2, M3] = await Promise.all(["k1", "k2", "m1", "m2", "m3"].map(id));
  const cariSlot = (konselorId: string, tanggal: string, jam: string) =>
    prisma.slot.findUniqueOrThrow({
      where: { konselorId_tanggal_jamMulai: { konselorId, tanggal, jamMulai: jamKeMenit(jam) } },
    });
  const isianLengkap = {
    nama: "Mahasiswa M1",
    programStudi: "Informatika",
    ringkasanMasalah: "Kesulitan mengatur stres akademik",
    riwayatKonseling: "",
    tingkatUrgensi: "REGULER" as const,
  };
  const pengajuanDari = async (mahasiswaId: string, slotId: string) =>
    prisma.janjiTemu.findFirstOrThrow({ where: { mahasiswaId, slotId } });

  uji("AC-03.1 kalender hanya memuat slot milik K1 pada 10 Des beserta statusnya", async () => {
    const daftar = await slot.slotKonselorPadaTanggal(K1, "2026-12-10");
    assert.deepEqual(daftar.map((s) => [s.jamMulai, s.status]), [[540, "TERSEDIA"], [600, "TERPESAN"]]);
    assert.equal(daftar[1].janjiTemuTerisi?.mahasiswa.namaLengkap, "Mahasiswa M1");
  });

  uji("AC-04.1 slot baru tersimpan Tersedia dan tampil bagi Mahasiswa", async () => {
    const hasil = await slot.tambahSlot(K1, { tanggal: "2026-12-16", jamMulai: "13.00", jamSelesai: "14.00" });
    assert.deepEqual(hasil, { ok: true, tanggal: "2026-12-16" });
    const baru = await cariSlot(K1, "2026-12-16", "13.00");
    assert.equal(baru.status, "TERSEDIA");
    const tersedia = await slot.slotTersediaDalamRentang("2026-12-16", "2026-12-16");
    assert.ok(tersedia.some((s) => s.id === baru.id && s.namaKonselor === "Konselor K1"));
  });

  uji("AC-05.1 slot tumpang tindih ditolak dengan pesan persis; kalender tidak berubah", async () => {
    const sebelum = await prisma.slot.count({ where: { konselorId: K1 } });
    const hasil = await slot.tambahSlot(K1, { tanggal: "2026-12-16", jamMulai: "13.30", jamSelesai: "14.30" });
    assert.deepEqual(hasil, { ok: false, pesan: "Slot bentrok dengan jadwal yang sudah ada." });
    assert.equal(await prisma.slot.count({ where: { konselorId: K1 } }), sebelum);
  });

  uji("A-18/A-19 slot bersambung boleh; tumpang tindih dengan slot Ditutup tetap bentrok; slot Konselor lain tidak bentrok", async () => {
    assert.equal((await slot.tambahSlot(K1, { tanggal: "2026-12-16", jamMulai: "14.00", jamSelesai: "15.00" })).ok, true);
    const ditutup = await slot.tambahSlot(K1, { tanggal: "2026-12-11", jamMulai: "11.30", jamSelesai: "12.30" });
    assert.equal(ditutup.ok ? undefined : ditutup.pesan, "Slot bentrok dengan jadwal yang sudah ada.");
    assert.equal((await slot.tambahSlot(K2, { tanggal: "2026-12-16", jamMulai: "13.00", jamSelesai: "14.00" })).ok, true);
  });

  uji("A-16/A-17 jam selesai sebelum jam mulai dan slot di masa lalu ditolak; isian kosong 'Wajib diisi'", async () => {
    const terbalik = await slot.tambahSlot(K1, { tanggal: "2026-12-17", jamMulai: "14.00", jamSelesai: "13.00" });
    assert.equal(terbalik.ok ? undefined : terbalik.pesan, "Jam selesai harus setelah jam mulai.");
    const lewat = await slot.tambahSlot(K1, { tanggal: "2026-12-08", jamMulai: "09.00", jamSelesai: "10.00" });
    assert.equal(lewat.ok ? undefined : lewat.pesan, "Waktu slot sudah lewat.");
    const kosong = await slot.tambahSlot(K1, { tanggal: "2026-12-17", jamMulai: "", jamSelesai: "14.00" });
    assert.equal(kosong.ok ? undefined : kosong.galat?.jamMulai, "Wajib diisi");
  });

  uji("AC-06.1 Tutup Slot mengubah slot Tersedia menjadi Ditutup dan hilang dari daftar Mahasiswa", async () => {
    const s = await cariSlot(K1, "2026-12-16", "13.00");
    assert.deepEqual(await slot.tutupSlot(K1, s.id), { ok: true });
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: s.id } })).status, "DITUTUP");
    const tersedia = await slot.slotTersediaDalamRentang("2026-12-16", "2026-12-16");
    assert.ok(!tersedia.some((x) => x.id === s.id));
  });

  uji("FR-06/FR-07 slot Terpesan dan slot milik Konselor lain tidak bisa ditutup", async () => {
    const terpesan = await cariSlot(K1, "2026-12-10", "10.00");
    assert.equal((await slot.tutupSlot(K1, terpesan.id)).ok, false);
    const milikK1 = await cariSlot(K1, "2026-12-15", "09.00");
    assert.equal((await slot.tutupSlot(K2, milikK1.id)).ok, false);
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: milikK1.id } })).status, "TERSEDIA");
  });

  uji("AC-08.1 Mahasiswa hanya melihat slot Tersedia 11 Des (Terpesan & Ditutup tidak tampil)", async () => {
    const daftar = await slot.slotTersediaDalamRentang("2026-12-11", "2026-12-11");
    assert.deepEqual(
      daftar.map((s) => `${s.namaKonselor} ${s.jamMulai}-${s.jamSelesai}`),
      ["Konselor K1 540-600", "Konselor K2 900-960"],
    );
  });

  uji("A-25 slot Tersedia yang jam mulainya sudah lewat tidak ditampilkan dan tidak bisa dipesan", async () => {
    const lampau = await prisma.slot.create({
      data: { konselorId: K2, tanggal: "2026-12-08", jamMulai: jamKeMenit("09.00"), jamSelesai: jamKeMenit("10.00") },
    });
    const daftar = await slot.slotTersediaDalamRentang("2026-12-08", "2026-12-08");
    assert.ok(!daftar.some((s) => s.id === lampau.id));
    assert.equal((await jt.ajukanJanjiTemu(M1, lampau.id, isianLengkap, true)).ok, false);
  });

  uji("AC-11.1 ringkasan masalah kosong ditandai 'Wajib diisi' dan pengajuan tidak tersimpan", async () => {
    const s = await cariSlot(K1, "2026-12-11", "09.00");
    const hasil = await jt.ajukanJanjiTemu(M1, s.id, { ...isianLengkap, ringkasanMasalah: "   " }, true);
    assert.deepEqual(hasil, { ok: false, alasan: "galat-isian", galat: { ringkasanMasalah: "Wajib diisi" } });
    const semuaKosong = await jt.ajukanJanjiTemu(M1, s.id, { nama: "", programStudi: "", ringkasanMasalah: "", riwayatKonseling: "", tingkatUrgensi: undefined as never }, true);
    assert.ok(!semuaKosong.ok && semuaKosong.alasan === "galat-isian");
    assert.deepEqual(semuaKosong.galat, { nama: "Wajib diisi", programStudi: "Wajib diisi", ringkasanMasalah: "Wajib diisi", tingkatUrgensi: "Wajib diisi" });
    assert.equal(await prisma.janjiTemu.count({ where: { slotId: s.id } }), 0);
  });

  uji("AC-13.1 (server) pengajuan tanpa persetujuan layanan tidak tersimpan", async () => {
    const s = await cariSlot(K1, "2026-12-11", "09.00");
    assert.deepEqual(await jt.ajukanJanjiTemu(M1, s.id, isianLengkap, false), { ok: false, alasan: "tanpa-persetujuan" });
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: s.id } })).status, "TERSEDIA");
  });

  uji("AC-11.2/AC-14.1/AC-15.1 pengajuan tanpa riwayat tersimpan Menunggu konfirmasi; slot jadi Terpesan", async () => {
    const s = await cariSlot(K1, "2026-12-11", "09.00");
    const hasil = await jt.ajukanJanjiTemu(M1, s.id, isianLengkap, true);
    assert.equal(hasil.ok, true);
    const baru = await pengajuanDari(M1, s.id);
    assert.equal(baru.status, "MENUNGGU_KONFIRMASI");
    assert.equal(baru.riwayatKonseling, null);
    assert.equal(baru.slotTerisiId, s.id);
    assert.equal(baru.persetujuanLayanan, true);
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: s.id } })).status, "TERPESAN");
    assert.ok((await jt.janjiTemuMahasiswa(M1)).some((j) => j.id === baru.id));
    assert.ok((await jt.daftarPengajuan(K1)).some((p) => p.id === baru.id));
    const tersedia = await slot.slotTersediaDalamRentang("2026-12-11", "2026-12-11");
    assert.ok(!tersedia.some((x) => x.id === s.id));
  });

  uji("AC-16.1 pengajuan kedua untuk slot yang sama ditolak; slot tetap milik pengajuan pertama", async () => {
    const s = await cariSlot(K2, "2026-12-11", "15.00");
    assert.equal((await jt.ajukanJanjiTemu(M1, s.id, isianLengkap, true)).ok, true);
    const kedua = await jt.ajukanJanjiTemu(M2, s.id, { ...isianLengkap, nama: "Mahasiswa M2" }, true);
    assert.deepEqual(kedua, { ok: false, alasan: "slot-terisi" });
    const semua = await prisma.janjiTemu.findMany({ where: { slotId: s.id } });
    assert.deepEqual(semua.map((j) => j.mahasiswaId), [M1]);
  });

  uji("AC-16.1 (bersamaan) dua pengiriman serentak untuk satu slot: tepat satu berhasil", async () => {
    const s = await cariSlot(K1, "2026-12-14", "15.00");
    const hasil = await Promise.all([
      jt.ajukanJanjiTemu(M2, s.id, { ...isianLengkap, nama: "Mahasiswa M2" }, true),
      jt.ajukanJanjiTemu(M3, s.id, { ...isianLengkap, nama: "Mahasiswa M3" }, true),
    ]);
    assert.equal(hasil.filter((h) => h.ok).length, 1);
    assert.equal(await prisma.janjiTemu.count({ where: { slotId: s.id } }), 1);
  });

  uji("AC-17.1 daftar pengajuan K1: Mendesak di atas Reguler; pengajuan K2 tidak tampil", async () => {
    const daftar = await jt.daftarPengajuan(K1);
    assert.equal(daftar[0].tingkatUrgensi, "MENDESAK");
    assert.equal(daftar[0].mahasiswa.namaLengkap, "Mahasiswa M2");
    const pertamaReguler = daftar.findIndex((p) => p.tingkatUrgensi === "REGULER");
    assert.ok(daftar.slice(pertamaReguler).every((p) => p.tingkatUrgensi === "REGULER"));
    const p4 = await pengajuanDari(M3, (await cariSlot(K2, "2026-12-15", "13.00")).id);
    assert.ok(!daftar.some((p) => p.id === p4.id));
  });

  uji("AC-18.1 detail P2 memuat kelima isian dan slot; K2 ditolak membuka P2 (UC-06 TN-1)", async () => {
    const p2 = await pengajuanDari(M2, (await cariSlot(K1, "2026-12-11", "13.00")).id);
    const detail = await jt.detailPengajuanUntukKonselor(K1, p2.id);
    assert.equal(detail.status, "ok");
    if (detail.status === "ok") {
      const d = detail.janjiTemu;
      assert.deepEqual(
        [d.nama, d.programStudi, d.ringkasanMasalah, d.riwayatKonseling, d.tingkatUrgensi, d.slot.tanggal],
        ["Mahasiswa M2", "Teknik Sipil", "Kesulitan mengelola tekanan akademik menjelang ujian", "Belum pernah", "MENDESAK", "2026-12-11"],
      );
    }
    assert.equal((await jt.detailPengajuanUntukKonselor(K2, p2.id)).status, "ditolak");
  });

  uji("AC-N02.2 M1 ditolak membuka janji temu milik M2", async () => {
    const p2 = await pengajuanDari(M2, (await cariSlot(K1, "2026-12-11", "13.00")).id);
    assert.equal((await jt.detailJanjiTemuUntukMahasiswa(M1, p2.id)).status, "ditolak");
    assert.equal((await jt.detailJanjiTemuUntukMahasiswa(M2, p2.id)).status, "ok");
  });

  uji("AC-19.1 Terima: status Diterima, keluar dari daftar, slot tetap Terpesan, notifikasi ke M2", async () => {
    const s = await cariSlot(K1, "2026-12-11", "13.00");
    const p2 = await pengajuanDari(M2, s.id);
    assert.deepEqual(await jt.putuskanPengajuan(K1, p2.id, "TERIMA"), { ok: true });
    assert.equal((await prisma.janjiTemu.findUniqueOrThrow({ where: { id: p2.id } })).status, "DITERIMA");
    assert.ok(!(await jt.daftarPengajuan(K1)).some((p) => p.id === p2.id));
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: s.id } })).status, "TERPESAN");
    const notifikasi = await prisma.notifikasi.findFirstOrThrow({ where: { penerimaId: M2, janjiTemuId: p2.id } });
    assert.equal(notifikasi.jenis, "PERUBAHAN_STATUS");
    assert.equal(notifikasi.statusBaru, "DITERIMA");
    assert.match(notifikasi.isi, /Jumat, 11 Desember 2026, 13\.00–14\.00 .*Diterima/);
  });

  uji("AC-20.1/AC-21.1 Tolak: status Ditolak, slot kembali Tersedia dan bisa dipesan, notifikasi ke M3", async () => {
    const s = await cariSlot(K1, "2026-12-14", "13.00");
    const p3 = await pengajuanDari(M3, s.id);
    assert.deepEqual(await jt.putuskanPengajuan(K1, p3.id, "TOLAK"), { ok: true });
    const setelah = await prisma.janjiTemu.findUniqueOrThrow({ where: { id: p3.id } });
    assert.equal(setelah.status, "DITOLAK");
    assert.equal(setelah.slotTerisiId, null);
    assert.ok(!(await jt.daftarPengajuan(K1)).some((p) => p.id === p3.id));
    assert.equal((await prisma.slot.findUniqueOrThrow({ where: { id: s.id } })).status, "TERSEDIA");
    assert.ok((await slot.slotTersediaDalamRentang("2026-12-14", "2026-12-14")).some((x) => x.id === s.id));
    const notifikasi = await prisma.notifikasi.findFirstOrThrow({ where: { penerimaId: M3, janjiTemuId: p3.id } });
    assert.equal(notifikasi.statusBaru, "DITOLAK");
    // Slot yang ditolak bisa dipesan lagi oleh Mahasiswa lain (A-32).
    assert.equal((await jt.ajukanJanjiTemu(M1, s.id, isianLengkap, true)).ok, true);
  });

  uji("FR-19/FR-20 pengajuan yang sudah diputuskan atau milik Konselor lain tidak bisa diputuskan", async () => {
    const p2 = await pengajuanDari(M2, (await cariSlot(K1, "2026-12-11", "13.00")).id);
    assert.deepEqual(await jt.putuskanPengajuan(K1, p2.id, "TOLAK"), { ok: false, pesan: jt.PESAN_SUDAH_DIPUTUSKAN });
    const p1 = await pengajuanDari(M1, (await cariSlot(K1, "2026-12-11", "15.00")).id);
    assert.deepEqual(await jt.putuskanPengajuan(K2, p1.id, "TERIMA"), { ok: false, pesan: jt.PESAN_AKSES_PENGAJUAN });
    assert.equal((await prisma.janjiTemu.findUniqueOrThrow({ where: { id: p1.id } })).status, "MENUNGGU_KONFIRMASI");
  });

  uji("model-data 5.3 konsistensi: setiap slot Terpesan ditempati tepat satu janji temu", async () => {
    const semua = await prisma.slot.findMany({ include: { janjiTemuTerisi: true } });
    for (const s of semua) assert.equal(s.status === "TERPESAN", s.janjiTemuTerisi !== null, `slot ${s.tanggal} ${s.jamMulai}`);
  });

  // ---------------------------------------------------------------------------------------------
  // UC-07 s.d. UC-10. Setiap skenario dimulai dari seed awal (beberapa AC memakai janji temu
  // JT-M1-10DES dalam keadaan awal berbeda) dan jam sistem diatur lewat setWaktu().
  // ---------------------------------------------------------------------------------------------
  const notif = await import("../src/lib/layanan/notifikasi");
  const cn = await import("../src/lib/layanan/case-notes");
  const waktu = await import("../src/lib/waktu");
  const simulasi = await import("../src/lib/waktu-simulasi");

  const setWaktu = (wib: string) => {
    process.env.SIMULATED_NOW = `${wib}+07:00`;
  };
  const seedUlang = async (wib = "2026-12-08T15:00:00") => {
    execSync("npx tsx prisma/seed.ts", { env: envUji, stdio: "ignore" });
    [K1, K2, M1, M2, M3] = await Promise.all(["k1", "k2", "m1", "m2", "m3"].map(id));
    setWaktu(wib);
  };
  /** Janji temu M1 dengan K1 pada Kamis, 10 Des 10.00 (seed: Diterima). */
  const jtM1_10Des = async () =>
    prisma.janjiTemu.findFirstOrThrow({ where: { mahasiswaId: M1, slotId: (await cariSlot(K1, "2026-12-10", "10.00")).id } });
  const statusJT = async (jtId: string) => (await prisma.janjiTemu.findUniqueOrThrow({ where: { id: jtId } })).status;
  const pengingatUntuk = (penerimaId: string, janjiTemuId?: string) =>
    prisma.notifikasi.findMany({
      where: { penerimaId, jenis: { in: ["PENGINGAT_H1", "PENGINGAT_30_MENIT"] }, ...(janjiTemuId ? { janjiTemuId } : {}) },
      orderBy: { tampilPada: "asc" },
    });
  /** Ajukan lalu terima janji temu (prasyarat "janji temu aktif"). */
  const janjiTemuDiterima = async (mahasiswaId: string, konselorId: string, slotId: string) => {
    const hasil = await jt.ajukanJanjiTemu(mahasiswaId, slotId, isianLengkap, true);
    assert.equal(hasil.ok, true);
    const p = await pengajuanDari(mahasiswaId, slotId);
    assert.deepEqual(await jt.putuskanPengajuan(konselorId, p.id, "TERIMA"), { ok: true });
    return p.id;
  };

  uji("[UC-07] batas H-2 sesi Kamis 10 Des = Selasa 8 Des 23.59.59 WIB", async () => {
    assert.equal(waktu.batasH2("2026-12-10").toISOString(), new Date("2026-12-08T23:59:59+07:00").toISOString());
  });

  uji("AC-22.1 Selasa 8 Des 15.00: K1 membatalkan janji temu 10 Des 10.00 → Dibatalkan", async () => {
    await seedUlang("2026-12-08T15:00:00");
    const j = await jtM1_10Des();
    assert.deepEqual(await jt.batalkanJanjiTemu(K1, j.id), { ok: true });
    const sesudah = await prisma.janjiTemu.findUniqueOrThrow({ where: { id: j.id } });
    assert.equal(sesudah.status, "DIBATALKAN");
    assert.equal(sesudah.slotTerisiId, null);
  });

  uji("AC-25.1 (batal) slot lama 10 Des 10.00 Ditutup di kalender K1 dan tidak tampil bagi M2", async () => {
    const s = await cariSlot(K1, "2026-12-10", "10.00");
    assert.equal(s.status, "DITUTUP");
    const kalender = await slot.slotKonselorPadaTanggal(K1, "2026-12-10");
    assert.equal(kalender.find((x) => x.id === s.id)?.status, "DITUTUP");
    const tersedia = await slot.slotTersediaDalamRentang("2026-12-10", "2026-12-10");
    assert.ok(!tersedia.some((x) => x.id === s.id));
  });

  uji("FR-26 pembatalan menghasilkan notifikasi status Dibatalkan (tanggal & jam) untuk M1", async () => {
    const n = await notif.daftarNotifikasi(M1);
    assert.equal(n[0].judul, "Status berubah");
    assert.match(n[0].isi, /Kamis, 10 Desember 2026, 10\.00–11\.00 .* berstatus Dibatalkan\./);
  });

  uji("AC-30.1 janji temu batal 8 Des: tidak ada pengingat Rabu 9 Des 00.00 maupun Kamis 10 Des 09.30", async () => {
    const j = await jtM1_10Des();
    for (const t of ["2026-12-09T00:00:00", "2026-12-10T09:30:00"]) {
      setWaktu(t);
      await notif.prosesPengingat();
    }
    assert.equal((await pengingatUntuk(M1, j.id)).length, 0);
    assert.equal((await pengingatUntuk(K1, j.id)).length, 0);
  });

  uji("AC-23.1 Rabu 9 Des: pembatalan ditolak dengan pesan persis; status tetap Diterima; slot tetap Terpesan", async () => {
    await seedUlang("2026-12-09T08:00:00");
    const j = await jtM1_10Des();
    assert.deepEqual(await jt.batalkanJanjiTemu(K1, j.id), {
      ok: false,
      pesan: "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang.",
    });
    assert.equal(await statusJT(j.id), "DITERIMA");
    assert.equal((await cariSlot(K1, "2026-12-10", "10.00")).status, "TERPESAN");
    assert.equal(await prisma.notifikasi.count(), 0);
  });

  uji("[batas] 8 Des 23.59 pembatalan masih diterima; 9 Des 00.00 sudah ditolak", async () => {
    await seedUlang("2026-12-08T23:59:00");
    assert.equal((await jt.batalkanJanjiTemu(K1, (await jtM1_10Des()).id)).ok, true);
    await seedUlang("2026-12-09T00:00:00");
    assert.equal((await jt.batalkanJanjiTemu(K1, (await jtM1_10Des()).id)).ok, false);
  });

  uji("AC-N05.1 Rabu 9 Des: batal 10 Des ditolak, batal 14 Des diterima; 0 pembatalan < H-2 tersimpan", async () => {
    await seedUlang("2026-12-09T10:00:00");
    const j10 = await jtM1_10Des();
    const j14 = await prisma.janjiTemu.findFirstOrThrow({ where: { slotId: (await cariSlot(K1, "2026-12-14", "10.00")).id } });
    assert.equal((await jt.batalkanJanjiTemu(K1, j10.id)).ok, false);
    assert.deepEqual(await jt.batalkanJanjiTemu(K1, j14.id), { ok: true });
    const batal = await prisma.janjiTemu.findMany({ where: { status: "DIBATALKAN" }, include: { slot: true } });
    assert.deepEqual(batal.map((b) => b.id), [j14.id]);
    for (const b of batal) assert.ok(waktu.sekarang() <= waktu.batasH2(b.slot.tanggal));
  });

  uji("[UC-07] pembatalan oleh Konselor lain, janji temu Menunggu konfirmasi, atau yang sudah batal ditolak", async () => {
    await seedUlang();
    const j = await jtM1_10Des();
    assert.deepEqual(await jt.batalkanJanjiTemu(K2, j.id), { ok: false, pesan: jt.PESAN_AKSES_JANJI_TEMU });
    const p1 = await pengajuanDari(M1, (await cariSlot(K1, "2026-12-11", "15.00")).id);
    assert.deepEqual(await jt.batalkanJanjiTemu(K1, p1.id), { ok: false, pesan: jt.PESAN_TIDAK_AKTIF });
    assert.equal((await jt.batalkanJanjiTemu(K1, j.id)).ok, true);
    assert.deepEqual(await jt.batalkanJanjiTemu(K1, j.id), { ok: false, pesan: jt.PESAN_TIDAK_AKTIF });
  });

  uji("AC-24.1 Jadwalkan Ulang 10 Des 10.00 → 11 Des 09.00: Dijadwalkan ulang, slot baru Terpesan", async () => {
    await seedUlang("2026-12-08T15:00:00");
    const j = await jtM1_10Des();
    const lama = await cariSlot(K1, "2026-12-10", "10.00");
    const baru = await cariSlot(K1, "2026-12-11", "09.00");
    const pilihan = await jt.slotPilihanJadwalUlang(K1);
    assert.ok(pilihan.some((s) => s.id === baru.id), "slot 11 Des 09.00 ada di pilihan");
    assert.ok(pilihan.every((s) => s.id !== lama.id));
    assert.deepEqual(await jt.jadwalkanUlangJanjiTemu(K1, j.id, baru.id), { ok: true });
    const sesudah = await prisma.janjiTemu.findUniqueOrThrow({ where: { id: j.id }, include: { slot: true } });
    assert.equal(sesudah.status, "DIJADWALKAN_ULANG");
    assert.deepEqual([sesudah.slot.tanggal, sesudah.slot.jamMulai, sesudah.slot.jamSelesai], ["2026-12-11", 540, 600]);
    assert.equal(sesudah.slotTerisiId, baru.id);
    assert.equal(sesudah.slotSebelumnyaId, lama.id);
    assert.equal((await cariSlot(K1, "2026-12-11", "09.00")).status, "TERPESAN");
    const dasborM1 = await jt.janjiTemuMahasiswa(M1);
    const tampil = dasborM1.find((x) => x.id === j.id);
    assert.equal(tampil?.status, "DIJADWALKAN_ULANG");
    assert.equal(tampil?.slot.tanggal, "2026-12-11");
  });

  uji("AC-25.1 (jadwal ulang) slot lama 10 Des 10.00 Ditutup dan tidak tampil bagi M2", async () => {
    const lama = await cariSlot(K1, "2026-12-10", "10.00");
    assert.equal(lama.status, "DITUTUP");
    assert.ok(!(await slot.slotTersediaDalamRentang("2026-12-10", "2026-12-10")).some((x) => x.id === lama.id));
  });

  uji("AC-26.1 notifikasi M1 memuat status Dijadwalkan ulang, 11 Desember 2026, dan jam 09.00", async () => {
    const [terbaru] = await notif.daftarNotifikasi(M1);
    assert.equal(terbaru.jenis, "PERUBAHAN_STATUS");
    assert.match(terbaru.isi, /Dijadwalkan ulang/);
    assert.match(terbaru.isi, /11 Desember 2026, 09\.00–10\.00/);
    assert.match(terbaru.isi, /Kamis, 10 Desember 2026, 10\.00–11\.00/);
    assert.equal((await notif.daftarNotifikasi(M2)).length, 0);
  });

  uji("AC-28.2 jadwal ulang: tidak ada pengingat Rabu 9 Des 00.00; pengingat H-1 Kamis 10 Des 00.00 untuk jadwal baru", async () => {
    const j = await jtM1_10Des().catch(() => null);
    assert.equal(j, null, "JT tidak lagi berada di slot 10 Des");
    const pindah = await prisma.janjiTemu.findFirstOrThrow({ where: { mahasiswaId: M1, status: "DIJADWALKAN_ULANG" } });
    setWaktu("2026-12-09T00:00:00");
    await notif.prosesPengingat();
    assert.equal((await pengingatUntuk(M1, pindah.id)).length, 0);
    assert.equal((await pengingatUntuk(K1, pindah.id)).length, 0);
    setWaktu("2026-12-10T00:00:00");
    await notif.prosesPengingat();
    const m1 = await pengingatUntuk(M1, pindah.id);
    const k1 = await pengingatUntuk(K1, pindah.id);
    assert.deepEqual([m1.length, k1.length], [1, 1]);
    assert.equal(m1[0].judul, "Pengingat H-1");
    assert.equal(m1[0].tanggalSesi, "2026-12-11");
    assert.equal(m1[0].jamMulaiSesi, 540);
  });

  uji("[UC-07] jadwal ulang ditolak: slot Konselor lain, slot tidak Tersedia, slot lewat; slot baru tetap utuh", async () => {
    await seedUlang("2026-12-08T15:00:00");
    const j = await jtM1_10Des();
    const k2 = await cariSlot(K2, "2026-12-10", "13.00");
    assert.deepEqual(await jt.jadwalkanUlangJanjiTemu(K1, j.id, k2.id), { ok: false, pesan: jt.PESAN_SLOT_BARU_TIDAK_TERSEDIA });
    const ditutup = await cariSlot(K1, "2026-12-11", "11.00");
    assert.equal((await jt.jadwalkanUlangJanjiTemu(K1, j.id, ditutup.id)).ok, false);
    assert.deepEqual(await jt.jadwalkanUlangJanjiTemu(K2, j.id, k2.id), { ok: false, pesan: jt.PESAN_AKSES_JANJI_TEMU });
    assert.equal(await statusJT(j.id), "DITERIMA");
    assert.equal((await cariSlot(K2, "2026-12-10", "13.00")).status, "TERSEDIA");
  });

  uji("A-40 jadwal ulang boleh setelah H-2 dan berulang; dua jadwal ulang serentak ke slot sama: tepat satu berhasil", async () => {
    await seedUlang("2026-12-09T12:00:00");
    const j = await jtM1_10Des();
    const s11 = await cariSlot(K1, "2026-12-11", "09.00");
    assert.equal((await jt.jadwalkanUlangJanjiTemu(K1, j.id, s11.id)).ok, true);
    const s15 = await cariSlot(K1, "2026-12-15", "09.00");
    assert.equal((await jt.jadwalkanUlangJanjiTemu(K1, j.id, s15.id)).ok, true);
    assert.equal((await cariSlot(K1, "2026-12-11", "09.00")).status, "DITUTUP");
    const j14 = await prisma.janjiTemu.findFirstOrThrow({ where: { slotId: (await cariSlot(K1, "2026-12-14", "10.00")).id } });
    const s14 = await cariSlot(K1, "2026-12-14", "15.00");
    const hasil = await Promise.all([
      jt.jadwalkanUlangJanjiTemu(K1, j.id, s14.id),
      jt.jadwalkanUlangJanjiTemu(K1, j14.id, s14.id),
    ]);
    assert.equal(hasil.filter((h) => h.ok).length, 1);
    const penempat = await prisma.janjiTemu.findMany({ where: { slotTerisiId: s14.id } });
    assert.equal(penempat.length, 1);
  });

  uji("A-45 sesi yang sudah dimulai tidak bisa dijadwalkan ulang", async () => {
    await seedUlang("2026-12-10T10:05:00");
    const j = await jtM1_10Des();
    const s15 = await cariSlot(K1, "2026-12-15", "09.00");
    assert.deepEqual(await jt.jadwalkanUlangJanjiTemu(K1, j.id, s15.id), { ok: false, pesan: jt.PESAN_SESI_DIMULAI });
  });

  uji("AC-27.1 dasbor M1 memuat janji temu M1 (Menunggu konfirmasi, Dibatalkan, ...) dan tidak memuat milik M2", async () => {
    await seedUlang("2026-12-08T15:00:00");
    assert.equal((await jt.batalkanJanjiTemu(K1, (await jtM1_10Des()).id)).ok, true);
    const daftar = await jt.janjiTemuMahasiswa(M1);
    const status = daftar.map((d) => d.status);
    assert.ok(status.includes("MENUNGGU_KONFIRMASI") && status.includes("DIBATALKAN"));
    const milikM1 = await prisma.janjiTemu.findMany({ where: { mahasiswaId: M1 } });
    assert.equal(daftar.length, milikM1.length);
    const milikM2 = await prisma.janjiTemu.findMany({ where: { mahasiswaId: M2 } });
    assert.ok(milikM2.every((m) => !daftar.some((d) => d.id === m.id)));
  });

  uji("AC-28.1 Rabu 9 Des 00.00: pengingat H-1 untuk sesi 10 Des 10.00 tampil di dasbor M1 dan K1", async () => {
    await seedUlang("2026-12-08T23:59:00");
    const j = await jtM1_10Des();
    await notif.prosesPengingat();
    assert.equal((await pengingatUntuk(M1, j.id)).length, 0, "belum ada sebelum 00.00");
    setWaktu("2026-12-09T00:00:00");
    assert.equal(await notif.prosesPengingat(), 2);
    const [m1] = await pengingatUntuk(M1, j.id);
    const [k1] = await pengingatUntuk(K1, j.id);
    assert.equal(m1.judul, "Pengingat H-1");
    assert.equal(m1.isi, "Sesi Kam 10 Des, 10.00 dengan Konselor K1");
    assert.equal(k1.isi, "Sesi Kam 10 Des, 10.00 dengan Mahasiswa M1");
    assert.equal(await notif.prosesPengingat(), 0, "tidak dibuat ganda saat dasbor dibuka lagi");
    assert.equal((await notif.daftarNotifikasi(M1))[0].judul, "Pengingat H-1");
  });

  uji("AC-29.1 Kamis 10 Des 09.30: pengingat kedua (30 menit) tampil di dasbor M1 dan K1", async () => {
    const j = await jtM1_10Des();
    setWaktu("2026-12-10T09:29:00");
    await notif.prosesPengingat();
    assert.equal((await pengingatUntuk(M1, j.id)).length, 1);
    setWaktu("2026-12-10T09:30:00");
    await notif.prosesPengingat();
    const m1 = await pengingatUntuk(M1, j.id);
    const k1 = await pengingatUntuk(K1, j.id);
    assert.deepEqual(m1.map((n) => n.jenis), ["PENGINGAT_H1", "PENGINGAT_30_MENIT"]);
    assert.deepEqual(k1.map((n) => n.jenis), ["PENGINGAT_H1", "PENGINGAT_30_MENIT"]);
    assert.equal(m1[1].judul, "Pengingat 30 menit");
  });

  uji("A-13 pengingat terlambat tetap dibuat bila sesi belum dimulai; tidak ada pengingat setelah sesi dimulai", async () => {
    await seedUlang("2026-12-10T09:45:00");
    const j = await jtM1_10Des();
    await notif.prosesPengingat(); // dasbor baru dibuka 09.45: H-1 dan 30 menit sama-sama tertunda
    assert.deepEqual((await pengingatUntuk(M1, j.id)).map((n) => n.jenis).sort(), ["PENGINGAT_30_MENIT", "PENGINGAT_H1"]);
    await seedUlang("2026-12-10T10:00:00");
    await notif.prosesPengingat();
    assert.equal((await pengingatUntuk(M1, (await jtM1_10Des()).id)).length, 0);
  });

  uji("[FR-30] pengajuan Menunggu konfirmasi tidak mendapat pengingat", async () => {
    await seedUlang("2026-12-11T14:40:00");
    const p1 = await pengajuanDari(M1, (await cariSlot(K1, "2026-12-11", "15.00")).id);
    await notif.prosesPengingat();
    assert.equal((await pengingatUntuk(M1, p1.id)).length, 0);
  });

  uji("AC-N04.1 tiga janji temu aktif 10 Des 09.00/10.00/13.00: 6 dari 6 pengingat di dasbor Mahasiswa dan Konselor", async () => {
    await seedUlang("2026-12-08T15:00:00");
    const jt09 = await janjiTemuDiterima(M2, K1, (await cariSlot(K1, "2026-12-10", "09.00")).id);
    const jt10 = (await jtM1_10Des()).id;
    const jt13 = await janjiTemuDiterima(M3, K2, (await cariSlot(K2, "2026-12-10", "13.00")).id);
    // Jam sistem berjalan per 1 menit dari Rabu 9 Des 00.00 sampai Kamis 10 Des 13.00.
    const mulai = new Date("2026-12-09T00:00:00+07:00").getTime();
    const akhir = new Date("2026-12-10T13:00:00+07:00").getTime();
    for (let t = mulai; t <= akhir; t += 60_000) {
      process.env.SIMULATED_NOW = new Date(t).toISOString();
      await notif.prosesPengingat();
    }
    const pengingat = await prisma.notifikasi.findMany({
      where: { janjiTemuId: { in: [jt09, jt10, jt13] }, jenis: { in: ["PENGINGAT_H1", "PENGINGAT_30_MENIT"] } },
    });
    const kunci = (penerimaId: string, janjiTemuId: string, jenis: string) =>
      pengingat.filter((n) => n.penerimaId === penerimaId && n.janjiTemuId === janjiTemuId && n.jenis === jenis).length;
    let tampil = 0;
    for (const [jtId, mhs, kons] of [[jt09, M2, K1], [jt10, M1, K1], [jt13, M3, K2]] as const) {
      for (const jenis of ["PENGINGAT_H1", "PENGINGAT_30_MENIT"]) {
        if (kunci(mhs, jtId, jenis) === 1 && kunci(kons, jtId, jenis) === 1) tampil += 1;
      }
    }
    assert.equal(tampil, 6, "6 dari 6 pengingat");
    assert.equal(pengingat.length, 12, "masing-masing untuk Mahasiswa dan Konselor, tanpa duplikat");
    // Waktu tampil: 30 menit sebelum sesi tepat pada menitnya.
    const tigaPuluh = pengingat.find((n) => n.janjiTemuId === jt13 && n.jenis === "PENGINGAT_30_MENIT");
    assert.equal(tigaPuluh?.tampilPada.toISOString(), new Date("2026-12-10T12:30:00+07:00").toISOString());
  });

  uji("[Mode Pengujian] waktu dari panel diutamakan di atas SIMULATED_NOW dan bisa dikembalikan", async () => {
    setWaktu("2026-12-08T15:00:00");
    simulasi.simpanWaktuSimulasi(new Date("2026-12-10T09:30:00+07:00"));
    assert.deepEqual(waktu.infoWaktu().sumber, "panel");
    assert.equal(waktu.formatWaktuPanjang(waktu.sekarang()), "Kamis, 10 Desember 2026 09.30");
    simulasi.simpanWaktuSimulasi(null);
    assert.equal(waktu.infoWaktu().sumber, "env");
    assert.equal(waktu.formatWaktuPanjang(waktu.sekarang()), "Selasa, 8 Desember 2026 15.00");
  });

  uji("AC-31.1 kata sandi kosong tidak membuka case notes; isi case notes tidak dikembalikan", async () => {
    await seedUlang("2026-12-10T11:00:00");
    assert.equal(await cn.konselorMenangani(K1, M1), true);
    const hasil = await cn.bukaCaseNotes(K1, M1, "");
    assert.equal(hasil.ok, false);
    assert.ok(!("riwayat" in hasil));
  });

  uji("AC-32.1 kata sandi khusus salah → 'Kata sandi salah.' dan isi tidak dikembalikan", async () => {
    const hasil = await cn.bukaCaseNotes(K1, M1, "salah123");
    assert.deepEqual(hasil, { ok: false, pesan: "Kata sandi salah." });
  });

  uji("AC-33.1 catatan sesi 10 Des tersimpan di riwayat M1 dengan tanggal sesi 10 Desember 2026", async () => {
    const buka = await cn.bukaCaseNotes(K1, M1, "password123");
    assert.ok(buka.ok);
    const sesi10 = buka.sesi.find((s) => s.tanggal === "2026-12-10");
    assert.ok(sesi10, "sesi 10 Des tersedia");
    assert.equal(buka.sesiAwalId, sesi10.id, "pilihan awal = sesi terdekat");
    const simpan = await cn.simpanCaseNote(K1, M1, buka.token, sesi10.id, "Klien menunjukkan kemajuan dalam mengelola stres.");
    assert.ok(simpan.ok);
    const baru = simpan.riwayat.find((c) => c.isi.startsWith("Klien menunjukkan kemajuan"));
    assert.equal(baru?.tanggalSesi, "2026-12-10");
    assert.equal(baru?.labelTanggal, "Kamis, 10 Desember 2026");
  });

  uji("AC-34.1 riwayat M1 terurut tanggal sesi: 3 Desember lalu 10 Desember 2026", async () => {
    const buka = await cn.bukaCaseNotes(K1, M1, "password123");
    assert.ok(buka.ok);
    assert.deepEqual(buka.riwayat.map((c) => c.tanggalSesi), ["2026-12-03", "2026-12-10"]);
  });

  uji("[FR-33] isi kosong 'Wajib diisi'; token salah/milik klien lain ditolak; sesi milik klien lain ditolak", async () => {
    const buka = await cn.bukaCaseNotes(K1, M1, "password123");
    assert.ok(buka.ok);
    const sesi = buka.sesi[0].id;
    const kosong = await cn.simpanCaseNote(K1, M1, buka.token, sesi, "   ");
    assert.equal(!kosong.ok && kosong.galatIsi, "Wajib diisi");
    const tokenPalsu = await cn.simpanCaseNote(K1, M1, buka.token + "x", sesi, "isi");
    assert.equal(!tokenPalsu.ok && tokenPalsu.perluVerifikasi, true);
    const tokenM2 = cn.buatTokenCaseNotes(K1, M2);
    assert.equal((await cn.simpanCaseNote(K1, M1, tokenM2, sesi, "isi")).ok, false);
    const jtM2 = await prisma.janjiTemu.findFirstOrThrow({ where: { mahasiswaId: M2, status: "DITERIMA" } });
    assert.equal((await cn.simpanCaseNote(K1, M1, buka.token, jtM2.id, "isi")).ok, false);
    assert.equal(await prisma.caseNote.count({ where: { mahasiswaId: M1 } }), 2, "hanya catatan 3 Des (seed) dan 10 Des (AC-33.1)");
  });

  uji("AC-34.2/AC-N01.1 K2 dan pengguna lain ditolak meski kata sandi khususnya benar; daftar klien K2 tanpa M1", async () => {
    assert.deepEqual(await cn.bukaCaseNotes(K2, M1, "password123"), {
      ok: false,
      pesan: "Anda tidak memiliki akses ke case notes ini.",
      aksesDitolak: true,
    });
    for (const bukanKonselor of [M1, M2]) {
      assert.equal((await cn.bukaCaseNotes(bukanKonselor, M1, "password123")).ok, false);
    }
    const tokenK2 = cn.buatTokenCaseNotes(K2, M1);
    assert.equal((await cn.simpanCaseNote(K2, M1, tokenK2, (await jtM1_10Des()).id, "isi")).ok, false);
    assert.equal(await cn.klienUntukKonselor(K2, M1), null);
    assert.ok(!(await cn.daftarKlien(K2)).some((k) => k.id === M1));
  });

  uji("A-54 daftar klien K1 = M1 dan M2 (pernah/sedang ditangani); M3 yang hanya Menunggu konfirmasi tidak", async () => {
    const klien = await cn.daftarKlien(K1);
    assert.deepEqual(klien.map((k) => k.namaLengkap), ["Mahasiswa M1", "Mahasiswa M2"]);
  });

  let gagal = 0;
  for (const kasus of daftarKasus) {
    try {
      await kasus.jalankan();
      console.log(`  LULUS  ${kasus.nama}`);
    } catch (error) {
      gagal += 1;
      console.log(`  GAGAL  ${kasus.nama}\n         ${(error as Error).message.split("\n").join("\n         ")}`);
    }
  }
  console.log(`\n${daftarKasus.length - gagal} dari ${daftarKasus.length} kasus lulus.`);
  await prisma.$disconnect();
  if (gagal > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    try {
      rmSync(folderUji, { recursive: true, force: true });
    } catch {
      // Abaikan bila file masih terkunci di Windows.
    }
  });
