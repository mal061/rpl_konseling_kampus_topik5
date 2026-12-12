/**
 * Uji HTTP kontrol akses dan isi halaman UC-01 s.d. UC-10 terhadap server yang sedang berjalan.
 *
 * Prasyarat:
 *   1. `npm run seed` (data awal segar)
 *   2. Server berjalan dengan jam simulasi 8 Des 2026 15.00 WIB, misalnya:
 *        SIMULATED_NOW="2026-12-08T15:00:00+07:00" di .env, lalu `npm run dev`
 * Jalankan: npm run uji:http   (alamat lain: UJI_URL=http://localhost:3001 npm run uji:http)
 *
 * Skrip hanya mengirim permintaan GET, sehingga data tidak berubah.
 */
import "dotenv/config";
import assert from "node:assert/strict";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../src/generated/prisma/client";
import { jamKeMenit, type Peran } from "../src/lib/domain";
import { NAMA_COOKIE_SESI, buatTokenSesi } from "../src/lib/sesi";

const BASIS = process.env.UJI_URL ?? "http://localhost:3000";
const prisma = new PrismaClient({ adapter: new PrismaLibSql({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" }) });

async function ambil(alamat: string, cookie?: string) {
  const respons = await fetch(BASIS + alamat, { redirect: "manual", headers: cookie ? { cookie } : {} });
  return { status: respons.status, lokasi: respons.headers.get("location") ?? "", html: await respons.text() };
}
const teks = (html: string) => html.replace(/<!-- -->/g, "");

async function main() {
  const pengguna = await prisma.pengguna.findMany();
  const cookieUntuk = (namaPengguna: string) => {
    const p = pengguna.find((x) => x.namaPengguna === namaPengguna)!;
    return `${NAMA_COOKIE_SESI}=${buatTokenSesi(p.id, p.peran as Peran)}`;
  };
  const [M1, M2, K1, K2] = ["m1", "m2", "k1", "k2"].map(cookieUntuk);
  const idPengguna = (n: string) => pengguna.find((x) => x.namaPengguna === n)!.id;
  const slot = (konselor: string, tanggal: string, jam: string) =>
    prisma.slot.findUniqueOrThrow({ where: { konselorId_tanggal_jamMulai: { konselorId: idPengguna(konselor), tanggal, jamMulai: jamKeMenit(jam) } } });
  const slotTersedia = await slot("k1", "2026-12-11", "09.00");
  const slotTerpesan = await slot("k1", "2026-12-11", "13.00");
  const p2 = await prisma.janjiTemu.findFirstOrThrow({ where: { slotId: slotTerpesan.id } });

  const kasus: [string, () => Promise<void>][] = [
    ["AC-N02.1 pengguna belum masuk diarahkan ke /masuk dari semua halaman", async () => {
      for (const alamat of ["/", "/dasbor", "/pesan", `/pesan/${slotTersedia.id}`, `/janji-temu/${p2.id}`, "/kalender", "/pengajuan", `/pengajuan/${p2.id}`, "/case-notes"]) {
        const r = await ambil(alamat);
        assert.ok(r.status >= 300 && r.status < 400 && r.lokasi.endsWith("/masuk"), `${alamat} → ${r.status} ${r.lokasi}`);
        assert.ok(!r.html.includes("Kesulitan"), `${alamat} membocorkan data`);
      }
    }],
    ["AC-N02.1 cookie sesi palsu ditolak", async () => {
      const r = await ambil("/dasbor", `${NAMA_COOKIE_SESI}=palsu.tandatangan`);
      assert.ok(r.lokasi.endsWith("/masuk"));
    }],
    ["UC-01 Halaman Masuk menampilkan isian akun kampus, kata sandi, dan tombol Masuk", async () => {
      const r = teks((await ambil("/masuk")).html);
      for (const t of ["Masuk dengan akun kampus", "Akun kampus", "Kata sandi", ">Masuk<"]) assert.ok(r.includes(t), t);
    }],
    ["A-6 pengguna yang sudah masuk diarahkan dari /masuk ke dasbor perannya", async () => {
      assert.ok((await ambil("/masuk", M1)).lokasi.endsWith("/dasbor"));
      assert.ok((await ambil("/masuk", K1)).lokasi.endsWith("/kalender"));
      assert.ok((await ambil("/", K1)).lokasi.endsWith("/kalender"));
    }],
    ["AC-01.1 Dasbor Mahasiswa tampil tanpa menu Kalender, Pengajuan, dan Case Notes", async () => {
      const r = await ambil("/dasbor", M1);
      assert.equal(r.status, 200);
      const h = teks(r.html);
      assert.ok(h.includes("Janji Temu Saya") && h.includes("Notifikasi") && h.includes("Pesan Janji Temu"));
      for (const href of ['href="/kalender"', 'href="/pengajuan"', 'href="/case-notes"']) assert.ok(!h.includes(href), href);
    }],
    ["AC-01.2/AC-03.1/AC-07.1 Kalender K1 10 Des: menu Konselor, slot milik K1, Batalkan & Jadwalkan Ulang pada slot Terpesan", async () => {
      const r = await ambil("/kalender?tanggal=2026-12-10", K1);
      assert.equal(r.status, 200);
      const h = teks(r.html);
      for (const href of ['href="/kalender"', 'href="/pengajuan"', 'href="/case-notes"']) assert.ok(h.includes(href), href);
      assert.ok(h.includes("Kamis, 10 Desember 2026"));
      assert.ok(h.includes("09.00–10.00") && h.includes("10.00–11.00"));
      assert.ok(!h.includes("13.00–14.00"), "slot K2 tampil di kalender K1");
      assert.equal((h.match(/>Tutup Slot</g) ?? []).length, 1, "Tutup Slot hanya untuk slot Tersedia");
      assert.ok(h.includes("Mahasiswa M1 · Diterima") && h.includes(">Batalkan<") && h.includes(">Jadwalkan Ulang<"));
      assert.ok(h.includes("Tambah Slot") && h.includes("Simpan Slot"));
    }],
    ["A-7 akses lintas peran ditolak tanpa menampilkan data", async () => {
      const a = teks((await ambil("/kalender?tanggal=2026-12-10", M1)).html);
      assert.ok(a.includes("Anda tidak memiliki akses ke halaman ini.") && !a.includes("Tutup Slot"));
      const b = teks((await ambil("/pengajuan", M1)).html);
      assert.ok(b.includes("Anda tidak memiliki akses ke halaman ini.") && !b.includes("Mahasiswa M2"));
      const c = teks((await ambil("/dasbor", K1)).html);
      assert.ok(c.includes("Anda tidak memiliki akses ke halaman ini.") && !c.includes("Janji Temu Saya"));
      const d = teks((await ambil(`/pesan/${slotTersedia.id}`, K1)).html);
      // Judul tab (<title>) statis boleh muncul; isi formulir dan data slot tidak boleh.
      assert.ok(d.includes("Anda tidak memiliki akses ke halaman ini.") && !d.includes("Kirim Pengajuan") && !d.includes("Slot dipilih"));
    }],
    ["AC-08.1 Pilih Slot 11 Des hanya menampilkan slot Tersedia beserta nama Konselor, tanggal, dan jam", async () => {
      const h = teks((await ambil("/pesan?tanggal=2026-12-11", M1)).html);
      assert.ok(h.includes("Konselor K1") && h.includes("Jumat, 11 Desember 2026 · 09.00–10.00"));
      assert.ok(h.includes("Konselor K2") && h.includes("15.00–16.00"));
      assert.ok(!h.includes("13.00–14.00") && !h.includes("11.00–12.00"), "slot Terpesan/Ditutup tampil");
    }],
    ["UC-03 Alt-1 tanggal tanpa slot menampilkan pesan", async () => {
      const h = teks((await ambil("/pesan?tanggal=2026-12-12", M1)).html);
      assert.ok(h.includes("Tidak ada slot Tersedia pada tanggal ini."));
    }],
    ["AC-09.1/AC-10.1/AC-12.1/AC-13.1 formulir: keterangan slot, tepat 5 isian, 3 pernyataan, tombol Kirim nonaktif", async () => {
      // Hanya bagian <main>; footer panel Simulasi Waktu (Mode Pengujian) bukan bagian formulir.
      const h = teks((await ambil(`/pesan/${slotTersedia.id}`, M1)).html).split("<footer")[0];
      assert.ok(h.includes("Konselor K1 · Jumat, 11 Desember 2026 · 09.00–10.00"));
      for (const label of ["Nama *", "Program studi *", "Ringkasan masalah / alasan konseling *", "Riwayat konseling sebelumnya (boleh dikosongkan)", "Tingkat urgensi *"]) assert.ok(h.includes(label), label);
      assert.equal((h.match(/<input id="|<textarea id="/g) ?? []).length, 4, "nama, prodi, ringkasan, riwayat");
      assert.equal((h.match(/name="tingkatUrgensi"/g) ?? []).length, 2, "Reguler dan Mendesak");
      assert.ok(!/orang tua|daring|luring|video/i.test(h), "ada isian data orang tua atau sesi daring");
      for (const t of ["hanya dipakai untuk layanan konseling kampus", "hanya diakses oleh Konselor yang menangani", "tidak dibagikan kepada pihak ketiga", "Saya telah membaca dan menyetujui persetujuan layanan ini."]) assert.ok(h.includes(t), t);
      assert.match(h, /<button type="submit" disabled=""[^>]*>Kirim Pengajuan<\/button>/);
      assert.ok(h.includes('value="Mahasiswa M1"') && h.includes('value="Informatika"'), "A-27 isian terisi otomatis");
    }],
    ["FR-16 membuka formulir slot Terpesan dialihkan ke daftar slot dengan pesan 'Slot sudah terisi'", async () => {
      const r = await ambil(`/pesan/${slotTerpesan.id}`, M1);
      assert.ok(r.lokasi.includes("/pesan?galat=slot-terisi"), r.lokasi);
      const h = teks((await ambil("/pesan?galat=slot-terisi", M1)).html);
      assert.ok(h.includes("Slot sudah terisi. Silakan pilih slot lain."));
    }],
    ["AC-17.1 daftar Pengajuan K1: Mendesak (M2) di atas Reguler (M1, M3); pengajuan K2 tidak tampil", async () => {
      const h = teks((await ambil("/pengajuan", K1)).html);
      const iM2 = h.indexOf("Mahasiswa M2"), iM1 = h.indexOf("Mahasiswa M1"), iM3 = h.indexOf("Mahasiswa M3");
      assert.ok(iM2 > 0 && iM2 < iM1 && iM1 < iM3, `${iM2} ${iM1} ${iM3}`);
      assert.ok(h.includes("Jum 11 Des, 13.00") && h.includes("Sen 14 Des, 13.00"));
      assert.ok(!h.includes("Sel 15 Des"), "pengajuan K2 tampil");
    }],
    ["AC-18.1 detail P2 menampilkan kelima isian, slot, dan tombol Terima/Tolak", async () => {
      const h = teks((await ambil(`/pengajuan/${p2.id}`, K1)).html);
      for (const t of ["Detail Pengajuan – Mahasiswa M2", "Teknik Sipil", "Kesulitan mengelola tekanan akademik menjelang ujian", "Belum pernah", "Mendesak", "Jumat, 11 Desember 2026 · 13.00–14.00", ">Terima<", ">Tolak<"]) assert.ok(h.includes(t), t);
    }],
    ["AC-N02.2 / UC-06 TN-1 K2 membuka pengajuan P2 milik K1 → ditolak", async () => {
      const h = teks((await ambil(`/pengajuan/${p2.id}`, K2)).html);
      assert.ok(h.includes("Anda tidak memiliki akses ke pengajuan ini."));
      assert.ok(!h.includes("Kesulitan mengelola tekanan akademik"));
    }],
    ["AC-N02.2 / UC-08 TN-1 M1 membuka janji temu M2 → ditolak; M2 bisa membukanya", async () => {
      const a = teks((await ambil(`/janji-temu/${p2.id}`, M1)).html);
      assert.ok(a.includes("Anda tidak memiliki akses ke janji temu ini.") && !a.includes("Kesulitan mengelola"));
      const b = teks((await ambil(`/janji-temu/${p2.id}`, M2)).html);
      assert.ok(b.includes("Kesulitan mengelola tekanan akademik menjelang ujian"));
    }],
    ["UC-07 kalender K1 10 Des: janji temu aktif punya tombol Batalkan/Jadwalkan Ulang aktif; pengajuan Menunggu tidak", async () => {
      const h = teks((await ambil("/kalender?tanggal=2026-12-10", K1)).html);
      assert.ok(h.includes(">Batalkan<") && h.includes(">Jadwalkan Ulang<"));
      assert.ok(!h.includes("belum tersedia"), "placeholder UC-07 sudah diganti");
      const sebelas = teks((await ambil("/kalender?tanggal=2026-12-11", K1)).html);
      assert.ok(sebelas.includes("Putuskan pengajuan ini di menu Pengajuan."));
    }],
    ["UC-09 panel Simulasi Waktu Sistem (Mode Pengujian) tampil di footer dengan jam sistem", async () => {
      for (const c of [M1, K1]) {
        const h = teks((await ambil(c === M1 ? "/dasbor" : "/kalender", c)).html);
        assert.ok(h.includes("Simulasi Waktu Sistem (Mode Pengujian)"));
        assert.ok(h.includes("Selasa, 8 Desember 2026 15.00 WIB"), "jam sistem 8 Des 15.00");
      }
    }],
    ["AC-27.1 dasbor M1 memuat janji temu M1 beserta status; janji temu M2 tidak tampil", async () => {
      const h = teks((await ambil("/dasbor", M1)).html);
      for (const t of ["Kamis, 10 Desember 2026", "Diterima", "Menunggu konfirmasi"]) assert.ok(h.includes(t), t);
      assert.ok(!h.includes("Senin, 14 Desember 2026"), "janji temu M2 14 Des tidak tampil");
    }],
    ["UC-10 menu Case Notes K1 memuat klien M1 dan M2; K2 tidak memuat M1", async () => {
      const k1 = teks((await ambil("/case-notes", K1)).html);
      assert.ok(k1.includes("Mahasiswa M1") && k1.includes("Mahasiswa M2"));
      assert.ok(!k1.includes("Mahasiswa M3"));
      const k2 = teks((await ambil("/case-notes", K2)).html);
      assert.ok(!k2.includes("Mahasiswa M1") && k2.includes("Belum ada klien"));
    }],
    ["AC-31.1 K1 membuka case notes M1: isian kata sandi khusus tampil, isi case notes belum tampil", async () => {
      const h = teks((await ambil(`/case-notes/${idPengguna("m1")}`, K1)).html);
      for (const t of ["Verifikasi Kata Sandi Khusus", "Wajib setiap kali case notes dibuka.", "Kata sandi khusus", "Buka Case Notes", "Riwayat Case Notes – Klien: Mahasiswa M1 (Informatika)"]) {
        assert.ok(h.includes(t), t);
      }
      assert.ok(!h.includes("Ringkasan sesi pertama"), "isi case notes tidak dikirim sebelum verifikasi");
    }],
    ["AC-34.2/AC-N01.1 K2, M1, dan M2 membuka case notes M1 lewat menu atau alamat langsung → 3 dari 3 ditolak", async () => {
      const k2 = teks((await ambil(`/case-notes/${idPengguna("m1")}`, K2)).html);
      assert.ok(k2.includes("Anda tidak memiliki akses ke case notes ini."));
      assert.ok(!k2.includes("Kata sandi khusus") && !k2.includes("Ringkasan sesi pertama"));
      for (const c of [M1, M2]) {
        for (const alamat of ["/case-notes", `/case-notes/${idPengguna("m1")}`]) {
          const h = teks((await ambil(alamat, c)).html);
          assert.ok(h.includes("Anda tidak memiliki akses ke halaman ini."), alamat);
          assert.ok(!h.includes("Ringkasan sesi pertama") && !h.includes("Kata sandi khusus"), alamat);
        }
      }
    }],
    ["NFR-03 halaman tidak memuat skrip, gaya, atau gambar dari luar sistem", async () => {
      for (const [alamat, c] of [["/masuk", undefined], ["/dasbor", M1], ["/kalender", K1], [`/pesan/${slotTersedia.id}`, M1], ["/case-notes", K1], [`/case-notes/${idPengguna("m1")}`, K1]] as const) {
        const h = (await ambil(alamat, c)).html;
        const luar = [...h.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith(BASIS));
        assert.deepEqual(luar, [], `${alamat}: ${luar.join(", ")}`);
      }
    }],
  ];

  let gagal = 0;
  for (const [nama, jalankan] of kasus) {
    try {
      await jalankan();
      console.log(`  LULUS  ${nama}`);
    } catch (error) {
      gagal += 1;
      console.log(`  GAGAL  ${nama}\n         ${(error as Error).message.split("\n").join("\n         ")}`);
    }
  }
  console.log(`\n${kasus.length - gagal} dari ${kasus.length} kasus lulus.`);
  if (gagal > 0) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
