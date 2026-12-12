# Sistem Layanan Konseling Kampus

Aplikasi web untuk memesan janji temu konseling antara Mahasiswa dan Konselor kampus. Fiturnya: slot ketersediaan Konselor, formulir pendaftaran dengan persetujuan layanan, penyaringan pengajuan, pembatalan maksimal H-2 dan penjadwalan ulang, notifikasi serta pengingat in-app (H-1 dan 30 menit sebelum sesi), dan case notes yang dilindungi kata sandi khusus.

| | |
|---|---|
| Mata kuliah | Rekayasa Perangkat Lunak (RPL 52338) |
| Kelompok | Topik 5 – Layanan Konseling Kampus |
| Anggota | Muhammad Hafidz Al Ahad · Malik Afif Buwono · Rasya Raihannabil |
| Dokumen acuan | `docs/SRS.md`, `docs/teknologi.md`, `docs/asumsi-ai.md`, `docs/model-data.md`, `docs/log-prompt.md`, wireframe di `docs/gambar/` |

## Teknologi

Sesuai `docs/teknologi.md`:

| Bagian | Teknologi |
|---|---|
| Platform | Aplikasi web yang berjalan 100% lokal di Windows: tanpa Docker, server database terpisah, atau layanan cloud |
| Bahasa | TypeScript (strict mode) |
| Framework full-stack | Next.js 16 (App Router, Server Components, Server Actions) dengan React 19 |
| Database & ORM | SQLite (file lokal `prisma/dev.db`) dengan Prisma ORM 7 dan driver adapter `@prisma/adapter-libsql`, tanpa kompilasi native C++ |
| Tampilan & ikon | Tailwind CSS 4 dan Lucide React |
| Autentikasi & sesi | Cookie HTTP-only lokal yang ditandatangani HMAC-SHA256 (tanpa OAuth eksternal); kata sandi di-hash dengan bcryptjs |
| Validasi input | Zod, dipakai bersama di sisi klien dan server |
| Integrasi eksternal | Tidak ada. Notifikasi dan pengingat disimulasikan di dalam aplikasi |

Privasi (NFR-03): tidak ada font, skrip, gambar, atau API pihak ketiga, dan data hanya tersimpan di file SQLite lokal. `.env.example` juga mematikan telemetri alat pengembang (`NEXT_TELEMETRY_DISABLED=1` untuk Next.js, `CHECKPOINT_DISABLE=1` untuk Prisma).

## Instalasi dan menjalankan di lokal

Prasyarat: **Node.js 20 atau lebih baru** (termasuk npm) dan Git.

```bash
# 1. Ambil kode dan pasang dependensi (postinstall otomatis menjalankan `prisma generate`)
git clone <url-repositori> rpl_konseling_kampus_topik5
cd rpl_konseling_kampus_topik5
npm install

# 2. (Opsional) salin konfigurasi lingkungan; tanpa .env semua nilai memakai bawaan
copy .env.example .env        # PowerShell/CMD.  Git Bash: cp .env.example .env

# 3. Migrasi database: membuat file prisma/dev.db beserta tabelnya dari prisma/schema.prisma
npx prisma db push

# 4. Seeding: mengisi akun uji dan data awal pengujian
npx prisma db seed            # sama dengan: npm run seed

# 5. Jalankan aplikasi
npm run dev                   # buka http://localhost:3000
```

Catatan:

- `prisma/dev.db` **tidak disimpan di Git**. File biner ini mudah konflik antaranggota tim, jadi setiap orang membuatnya sendiri dengan langkah 3 dan 4. Kedua perintah hanya perlu diulang bila skema berubah atau bila data ingin dikembalikan ke kondisi awal.
- **Seeding mengosongkan semua data lama** lalu mengisi ulang data awal. Jalankan `npx prisma db seed` kapan saja untuk mengulang skenario pengujian dari awal.
- Variabel `.env` yang tersedia: `DATABASE_URL` (bawaan `file:./prisma/dev.db`), `SESSION_SECRET` (kunci tanda tangan cookie), `SIMULATED_NOW` (jam simulasi), dan `MODE_PENGUJIAN` (`false` menyembunyikan panel Simulasi Waktu).
- Versi produksi lokal: `npm run build` lalu `npm run start`.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan di http://localhost:3000 |
| `npx prisma db push` | Membuat/menyinkronkan tabel SQLite sesuai skema |
| `npx prisma db seed` / `npm run seed` | Mengisi ulang akun dan data uji |
| `npm run typecheck` | Pemeriksaan TypeScript (`next typegen` + `tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm run build` | Build produksi |
| `npm run uji` | Uji otomatis Acceptance Criteria (lihat [Pengujian otomatis](#pengujian-otomatis)) |
| `npm run uji:http` | Uji HTTP halaman dan kontrol akses terhadap server yang sedang berjalan |

## Akun uji

Semua akun dibuat oleh seeding (`prisma/seed.ts`). Masuk di http://localhost:3000/masuk.

| Akun | Peran | Nama pengguna | Kata sandi masuk | Kata sandi khusus Case Notes | Program studi |
|---|---|---|---|---|---|
| M1 – Mahasiswa M1 | Mahasiswa | `m1` | `password123` | — (Mahasiswa tidak punya akses Case Notes) | Informatika |
| M2 – Mahasiswa M2 | Mahasiswa | `m2` | `password123` | — | Teknik Sipil |
| M3 – Mahasiswa M3 | Mahasiswa | `m3` | `password123` | — | Psikologi |
| K1 – Konselor K1 | Konselor | `k1` | `password123` | `password123` | — |
| K2 – Konselor K2 | Konselor | `k2` | `password123` | `password123` | — |

Nama pengguna tidak peka huruf besar/kecil (`M1` sama dengan `m1`). Kata sandi khusus Case Notes disimpan sebagai hash di kolom terpisah (`kataSandiKhususHash`), tetapi nilai bawaannya sama dengan kata sandi masuk (asumsi A-52). Untuk membedakannya, ubah konstanta `KATA_SANDI_KHUSUS_CASE_NOTES` di `prisma/seed.ts` lalu jalankan ulang `npx prisma db seed`.

Mahasiswa masuk ke **Dasbor** (`/dasbor`); Konselor masuk ke **Kalender** (`/kalender`).

## Fitur (UC-01 s.d. UC-10)

| Halaman | Alamat | Peran | Kebutuhan |
|---|---|---|---|
| Halaman Masuk | `/masuk` | Semua | UC-01, FR-01, FR-02 |
| Dasbor Mahasiswa (janji temu, notifikasi, pengingat) | `/dasbor` | Mahasiswa | UC-08, UC-09, FR-26 s.d. FR-30 |
| Pilih Slot | `/pesan?tanggal=YYYY-MM-DD` | Mahasiswa | UC-03, FR-08 |
| Formulir Pendaftaran dan Persetujuan Layanan | `/pesan/[slotId]` | Mahasiswa | UC-03 s.d. UC-05, FR-09 s.d. FR-16 |
| Detail janji temu | `/janji-temu/[id]` | Mahasiswa pemilik | A-50, NFR-02 |
| Dasbor Konselor – Kalender (Tambah Slot, Tutup Slot, notifikasi, pengingat) | `/kalender?tanggal=YYYY-MM-DD` | Konselor | UC-02, UC-09, FR-03 s.d. FR-07, FR-28, FR-29 |
| Batalkan / Jadwalkan Ulang (dialog pada kartu slot Terpesan) | `/kalender?tanggal=YYYY-MM-DD` | Konselor pemilik slot | UC-07, FR-22 s.d. FR-26, NFR-05 |
| Daftar dan detail Pengajuan (Terima/Tolak) | `/pengajuan`, `/pengajuan/[id]` | Konselor pemilik slot | UC-06, FR-17 s.d. FR-21 |
| Case Notes – daftar klien yang ditangani | `/case-notes` | Konselor | UC-10 |
| Case Notes klien (kata sandi khusus, riwayat, Simpan Catatan) | `/case-notes/[mahasiswaId]` | Konselor yang menangani | UC-10, FR-31 s.d. FR-34, NFR-01 |
| Panel "Simulasi Waktu Sistem (Mode Pengujian)" | footer setiap halaman | Semua | Pengujian FR-23, FR-28 s.d. FR-30 |

Kontrol akses (NFR-01, NFR-02): pengguna yang belum masuk diarahkan ke `/masuk`. Halaman milik peran lain menampilkan "Anda tidak memiliki akses ke halaman ini." Pengajuan, janji temu, atau case notes milik pengguna lain ditolak dengan pesan khusus.

Aturan utama:

- **Batalkan** diterima paling lambat pukul 23.59 pada H-2 (sesi Kamis 10 Des → batas Selasa 8 Des 23.59). Setelah itu muncul "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang." Pembatalan yang berhasil: status Dibatalkan, slot lama Ditutup, notifikasi ke Mahasiswa.
- **Jadwalkan Ulang** boleh kapan saja sebelum sesi dimulai. "Simpan Jadwal Baru" memindahkan janji temu ke slot Tersedia lain milik Konselor: status Dijadwalkan ulang, slot baru Terpesan, slot lama Ditutup, notifikasi berisi status, tanggal, dan jam baru.
- **Pengingat** H-1 (mulai pukul 00.00 sehari sebelum sesi) dan 30 menit sebelum jam mulai, untuk janji temu Diterima/Dijadwalkan ulang. Pengingat muncul di dasbor Mahasiswa dan Kalender Konselor, tanpa duplikat, dan dilewati bila janji temu dibatalkan atau dipindah.
- **Case Notes** hanya untuk Konselor yang menangani klien. Kata sandi khusus diminta setiap kali case notes klien dibuka; salah → "Kata sandi salah." Riwayat terurut dari sesi terlama ke terbaru.

## Panduan Simulasi Waktu Sistem

Tanggal pada skenario uji (Desember 2026) berbeda dengan tanggal sebenarnya, jadi jam sistem perlu disimulasikan (asumsi A-12). Cara termudah memakai panel **"Simulasi Waktu Sistem (Mode Pengujian)"** di bagian bawah setiap halaman:

1. Pilih tanggal dan jam (WIB) lalu klik **Terapkan**, atau klik salah satu tombol cepat: **Sel 8 Des 15.00**, **Rab 9 Des 00.00**, **Kam 10 Des 00.00**, **Kam 10 Des 09.30**.
2. Baris "Waktu sistem" di panel menampilkan jam yang sedang berlaku. Jam ini sama untuk semua akun dan tetap tersimpan meski server dimulai ulang (file `.waktu-simulasi.json`, tidak ikut Git).
3. Klik **Kembali ke jam asli** untuk berhenti menyimulasikan.

Alternatif tanpa panel: isi `SIMULATED_NOW` di `.env` (misalnya `SIMULATED_NOW="2026-12-08T15:00:00+07:00"`) lalu mulai ulang `npm run dev`. Waktu dari panel diutamakan di atas `SIMULATED_NOW`.

Mulailah setiap skenario dari data awal (`npx prisma db seed`). Skenario berikut memakai janji temu **M1 dengan K1 pada Kamis, 10 Des 10.00 (Diterima)**.

### A. Batas pembatalan H-2 (AC-22.1, AC-23.1, AC-N05.1)

| Langkah | Waktu sistem | Aksi | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Sel 8 Des 15.00 | Masuk sebagai `k1`, buka Kalender tanggal 10 Des, klik **Batalkan** pada sesi 10.00 lalu konfirmasi | Status Dibatalkan, slot 10.00 Ditutup; M1 mendapat notifikasi pembatalan |
| 2 | Seed ulang, lalu **Rab 9 Des 00.00** (atau jam berapa pun pada 9 Des) | Klik **Batalkan** pada sesi 10 Des 10.00 | Pesan "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang."; status tetap Diterima |
| 3 | Rab 9 Des | Klik **Batalkan** pada sesi M2 Senin 14 Des 10.00 | Diterima, karena batas H-2-nya Sabtu 12 Des 23.59 |

Batas H-2 = pukul 23.59 dua hari kalender sebelum sesi. Pada 8 Des 23.59 pembatalan sesi 10 Des masih diterima; mulai 9 Des 00.00 ditolak.

### B. Jadwalkan Ulang (AC-24.1 s.d. AC-26.1)

Pada **Sel 8 Des 15.00**, `k1` klik **Jadwalkan Ulang** pada sesi 10 Des 10.00, pilih slot **Jumat, 11 Desember 2026 · 09.00–10.00**, lalu klik **Simpan Jadwal Baru**. Hasilnya: janji temu tampil pada 11 Des 09.00 dengan status Dijadwalkan ulang, slot 10 Des 10.00 Ditutup, dan dasbor `m1` menampilkan notifikasi berisi status, tanggal, dan jam baru.

### C. Pengingat H-1 dan 30 menit (AC-28.1, AC-29.1)

| Langkah | Waktu sistem | Aksi | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Sel 8 Des 15.00 | Buka dasbor `m1` | Belum ada pengingat |
| 2 | **Rab 9 Des 00.00** | Buka dasbor `m1` dan Kalender `k1` | Notifikasi **Pengingat H-1**: "Sesi Kam 10 Des, 10.00 dengan …" di kedua dasbor |
| 3 | **Kam 10 Des 09.30** | Buka dasbor `m1` dan Kalender `k1` | Notifikasi **Pengingat 30 menit**: "Sesi Kam 10 Des pukul 10.00 dengan … dimulai 30 menit lagi" di kedua dasbor |

Pengingat dibuat saat dasbor dibuka pada atau setelah waktu pemicu. Pengingat yang tertunda tetap muncul selama sesi belum dimulai, dan membuka dasbor berulang kali tidak membuat pengingat ganda.

### D. Pengingat dilewati setelah batal atau jadwal ulang (AC-28.2, AC-30.1)

1. Seed ulang, setel **Sel 8 Des 15.00**, lalu batalkan (skenario A1) atau jadwalkan ulang (skenario B) sesi 10 Des 10.00.
2. Majukan jam ke **Rab 9 Des 00.00**, lalu **Kam 10 Des 00.00** dan **Kam 10 Des 09.30**, sambil membuka dasbor `m1` dan `k1`.
3. Tidak ada pengingat untuk jadwal 10 Des. Untuk jadwal ulang, Pengingat H-1 jadwal baru (Jum 11 Des 09.00) muncul pada Kam 10 Des 00.00.

Lakukan pembatalan/jadwal ulang **sebelum** memajukan jam. Jika dasbor sudah dibuka pada 9 Des sementara jadwal lama masih aktif, pengingat jadwal lama memang sudah terbit saat itu.

| Skenario | Nilai `SIMULATED_NOW` yang setara |
|---|---|
| Pemesanan, penyaringan, pembatalan sebelum H-2 | `2026-12-08T15:00:00+07:00` |
| Pembatalan setelah H-2 | `2026-12-09T10:00:00+07:00` |
| Pengingat H-1 sesi 10 Des | `2026-12-09T00:00:00+07:00` |
| Pengingat H-1 jadwal baru 11 Des | `2026-12-10T00:00:00+07:00` |
| Pengingat 30 menit sesi 10 Des 10.00 | `2026-12-10T09:30:00+07:00` |
| Menulis case notes sesi 10 Des (AC-33.1) | `2026-12-10T11:00:00+07:00` |

## Data awal pengujian (Desember 2026, WIB)

| Konselor | Tanggal | Jam | Status slot | Janji temu | Dipakai untuk |
|---|---|---|---|---|---|
| K1 | Kamis, 3 Des | 10.00–11.00 | Terpesan | M1 · Diterima (sesi lampau, sudah punya case notes) | AC-34.1 |
| K1 | Kamis, 10 Des | 09.00–10.00 | Tersedia | — | AC-03.1 |
| K1 | Kamis, 10 Des | 10.00–11.00 | Terpesan | M1 · Diterima | AC-07.1, AC-22.1–AC-30.1, AC-33.1 |
| K1 | Jumat, 11 Des | 09.00–10.00 | Tersedia | — | AC-08.1, AC-09.1, AC-24.1 (slot tujuan jadwal ulang) |
| K1 | Jumat, 11 Des | 11.00–12.00 | Ditutup | — | AC-08.1 |
| K1 | Jumat, 11 Des | 13.00–14.00 | Terpesan | **P2** M2 · Mendesak · Menunggu konfirmasi | AC-17.1–AC-19.1 |
| K1 | Jumat, 11 Des | 15.00–16.00 | Terpesan | **P1** M1 · Reguler · Menunggu konfirmasi | AC-17.1 |
| K1 | Senin, 14 Des | 10.00–11.00 | Terpesan | M2 · Diterima | AC-N05.1 |
| K1 | Senin, 14 Des | 13.00–14.00 | Terpesan | **P3** M3 · Reguler · Menunggu konfirmasi | AC-17.1, AC-20.1, AC-21.1 |
| K1 | Senin, 14 Des | 15.00–16.00 | Tersedia | — | UC-03 Alt-1 |
| K1 | Selasa, 15 Des | 09.00–10.00 | Tersedia | — | Wireframe Pilih Slot |
| K2 | Kamis, 10 Des | 13.00–14.00 | Tersedia | — | AC-03.1 (slot K2 tidak tampil di kalender K1) |
| K2 | Jumat, 11 Des | 15.00–16.00 | Tersedia | — | AC-16.1 |
| K2 | Selasa, 15 Des | 13.00–14.00 | Terpesan | **P4** M3 · Mendesak · Menunggu konfirmasi | AC-17.1 |

Case notes awal: satu catatan K1 untuk M1 pada sesi 3 Desember 2026. Notifikasi awal: kosong (dibuat sistem saat skenario dijalankan).

Beberapa AC di SRS memakai keadaan awal yang tidak bisa berlaku bersamaan, jadi seed memilih satu keadaan yang konsisten:

- AC-08.1 menyebut slot K1 11 Des 15.00 Ditutup, AC-16.1 menyebutnya Tersedia, dan wireframe Pengajuan menempatkan P1 (M1) di sana. Seed mengikuti wireframe Pengajuan; slot Ditutup dipindah ke 11.00, dan AC-16.1 memakai slot K2 11 Des 15.00.
- UC-03 Alt-1 menyebut tidak ada slot Tersedia pada 10 Des, sedangkan AC-03.1 membutuhkan slot K1 10 Des 09.00 Tersedia. Seed mengikuti AC-03.1.
- AC-27.1 dan wireframe Dasbor Mahasiswa menggambarkan keadaan setelah skenario pembatalan/jadwal ulang dijalankan.

## Pengujian otomatis

```bash
npm run uji        # 51 kasus AC UC-02 s.d. UC-10 di lapisan layanan, pada basis data sementara
                   # (prisma/dev.db tidak disentuh)
npm run uji:http   # 22 kasus kontrol akses dan isi halaman; butuh data awal (npx prisma db seed) dan
                   # server berjalan dengan SIMULATED_NOW="2026-12-08T15:00:00+07:00" tanpa waktu dari panel
```

## Struktur folder

```
docs/                  dokumen SRS, teknologi, asumsi AI, model data, log prompt, wireframe
prisma/                schema.prisma, seed.ts, dev.db (dibuat lokal)
scripts/               uji-ac.ts, uji-http.ts
src/app/               halaman per peran: (mahasiswa)/, (konselor)/, masuk/, actions/
src/components/        komponen UI bersama (Header, PanelNotifikasi, PanelSimulasiWaktu, ...)
src/lib/               domain, validasi, sesi, auth, waktu, prisma
src/lib/layanan/       aturan bisnis: slot, janji-temu, notifikasi (pengingat), case-notes
```

## Pemecahan masalah

- **`The table ... does not exist`** atau login selalu gagal: jalankan `npx prisma db push` lalu `npx prisma db seed`.
- **`Cannot find module '@/generated/prisma/client'`**: jalankan `npx prisma generate` (biasanya otomatis saat `npm install`).
- **Port 3000 terpakai**: `npm run dev -- -p 3001`.
- **Jam sistem tidak sesuai harapan**: periksa baris "Waktu sistem" di panel Simulasi Waktu; klik "Kembali ke jam asli" untuk menghapus waktu dari panel.
