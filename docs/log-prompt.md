# Log Prompt — Sistem Layanan Konseling Kampus

### Prompt 1 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Memahami SRS.md, teknologi.md, dan wireframe serta mencatat asumsi AI tanpa menulis kode
Prompt   :
Baca seluruh isi docs/SRS.md, docs/teknologi.md, dan semua file gambar di dalam folder docs/gambar/. JANGAN menulis atau membuat file kode aplikasi apa pun pada tahap ini. Lakukan hal berikut: 1. Rangkum pemahamanmu mengenai seluruh aktor, daftar Use Case (UC-01 sampai UC-10), Functional Requirements (FR), Acceptance Criteria (AC), Non-Functional Requirements (NFR), serta aturan bisnis utama dan komponen tampilan dari setiap wireframe di docs/gambar/. 2. Identifikasi setiap bagian di docs/SRS.md atau wireframe yang masih ambigu, kurang rinci, atau belum dijelaskan aturan teknisnya. 3. JANGAN bertanya balik kepada saya mengenai bagian yang ambigu tersebut. Pilih asumsi paling sederhana dan masuk akal, lalu tuliskan langsung seluruh asumsi tersebut ke dalam file docs/asumsi-ai.md menggunakan tabel Markdown dengan kolom: | No | Asumsi AI | Kebutuhan terkait | Penyebab di SRS | Tindak lanjut di M5 |.
Ringkasan respons:
AI membaca SRS.md (versi 1.0), teknologi.md, dan 9 gambar (diagram use case dan 8 wireframe), lalu merangkum hasilnya di jawaban:
- **Aktor:** Mahasiswa (klien); Konselor (Konselor Mahasiswa dan Konselor Ahli dalam satu peran); Waktu (jam sistem, memicu pengingat H-1 dan 30 menit).
- **Use case:**
  - UC-01 Masuk ke sistem
  - UC-02 Mengelola slot ketersediaan
  - UC-03 Memesan janji temu, dengan «include» ke UC-04 Mengisi formulir pendaftaran dan UC-05 Menyetujui persetujuan layanan
  - UC-06 Menyaring pengajuan
  - UC-07 Membatalkan/menjadwalkan ulang
  - UC-08 Melihat status dan notifikasi
  - UC-09 Mengirim pengingat jadwal
  - UC-10 Mengelola case notes
- **Kebutuhan:** 34 FR (30 Must, 4 Should), 37 AC dengan data uji M1–M3 dan K1–K2 pada Desember 2026, serta 7 NFR beserta AC-nya:
  - NFR-01: case notes hanya untuk 1 Konselor yang menangani
  - NFR-02: data klien hanya untuk pemilik
  - NFR-03: 0 data ke pihak ketiga
  - NFR-04: pengingat 100% janji temu aktif
  - NFR-05: 0 pembatalan kurang dari H-2
  - NFR-06: tanpa buku panduan
  - NFR-07: tanpa plugin
- **Aturan bisnis utama:**
  - Status slot: Tersedia/Terpesan/Ditutup.
  - Status janji temu: Menunggu konfirmasi/Diterima/Ditolak/Dibatalkan/Dijadwalkan ulang; janji temu aktif = Diterima atau Dijadwalkan ulang.
  - Bentrok: rentang waktu tumpang tindih pada Konselor yang sama, atau satu slot dipesan dua kali.
  - Formulir: tepat 5 isian; riwayat konseling opsional; tombol Kirim nonaktif sampai persetujuan dicentang.
  - Urutan pengajuan: Mendesak di atas Reguler.
  - Pembatalan: hanya oleh Konselor, paling lambat pukul 23.59 pada H-2; setelah itu harus Jadwalkan Ulang.
  - Pengingat: hanya untuk janji temu aktif dan mengikuti jadwal baru.
  - Case notes: kata sandi khusus diminta setiap kali dibuka.
- **Komponen wireframe:** Halaman Masuk, Kalender Konselor, Dialog Jadwalkan Ulang, Daftar Pengajuan, Case Notes, Pilih Slot, Formulir dan Persetujuan Layanan, serta Dasbor Mahasiswa.
- **Teknologi:** Next.js App Router, TypeScript strict, Prisma + SQLite, Tailwind CSS, Lucide React, Zod, dan sesi HTTP-only cookie, semuanya berjalan lokal.

Sebanyak 65 asumsi dicatat di docs/asumsi-ai.md dalam 9 kelompok (A–I): akun dan sesi; waktu dan simulasi jam; slot dan kalender; pemesanan dan formulir; penyaringan; pembatalan dan jadwal ulang; dasbor dan notifikasi; case notes; teknologi dan NFR. Asumsi utama:
- Zona waktu WIB (A-10).
- Pengingat dibuat saat halaman dimuat, dengan jam simulasi lewat `SIMULATED_NOW` (A-11, A-12).
- Kata sandi khusus sama dengan kata sandi login (A-52; diperbarui pada Prompt 2).
- Pertentangan FR-07 dengan FR-22/FR-24 diselesaikan dengan tombol nonaktif untuk pengajuan Menunggu konfirmasi (A-22).
- Tidak ada urgensi bawaan, walaupun wireframe menampilkan Reguler terpilih (A-29).
- Slot Ditutup ikut dihitung dalam pemeriksaan bentrok (A-19).
- Fitur keluar (logout) ditambahkan (A-5).
- Batas waktu penjadwalan ulang ditetapkan (A-39).
- Halaman detail janji temu untuk Mahasiswa ditambahkan tanpa wireframe (A-50).
- Cara memilih klien dan sesi di Case Notes ditetapkan (A-54, A-55).
Tidak ada file kode yang dibuat.
Hasil    : Berhasil

### Prompt 2 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Merancang model data lengkap di docs/model-data.md dan memperbarui asumsi terkait
Prompt   :
Berdasarkan docs/SRS.md, docs/teknologi.md, docs/asumsi-ai.md, dan seluruh wireframe di docs/gambar/, rancang struktur basis data (skema entitas, atribut, tipe data, relasi, constraint unik, dan nilai enum status) untuk Sistem Layanan Konseling Kampus. JANGAN menulis kode aplikasi pada tahap ini. Pastikan rancangan mencakup: 1. Entitas Pengguna. 2. Entitas Slot Ketersediaan. 3. Entitas Janji Temu. 4. Entitas Notifikasi In-App. 5. Entitas Case Notes. Tuliskan seluruh rancangan tersebut ke dalam file docs/model-data.md beserta penjelasan aturan validasi relasi dan statusnya.
Ringkasan respons:
AI membuat docs/model-data.md dengan 7 bagian: prinsip rancangan, diagram relasi entitas (Mermaid), nilai enum, entitas dan atribut, aturan validasi relasi dan status, pemetaan ke FR/NFR, dan data awal (seed). Entitas yang dirancang:
- **Pengguna:** `namaPengguna` (unik), `kataSandiHash` (bcryptjs), `peran` MAHASISWA/KONSELOR, `namaLengkap`, `programStudi` (khusus Mahasiswa), dan `kataSandiKhususHash` (khusus Konselor).
- **Slot:** `konselorId`, `tanggal` (`YYYY-MM-DD`, WIB), `jamMulai`/`jamSelesai` (menit sejak 00.00), status TERSEDIA/TERPESAN/DITUTUP, dan constraint unik `(konselorId, tanggal, jamMulai)`.
- **JanjiTemu:**
  - Relasi: `mahasiswaId`, `slotId`, `slotSebelumnyaId` (untuk jadwal ulang), dan `slotTerisiId` (unik dan kosong bila Ditolak/Dibatalkan), sehingga basis data menjamin satu slot hanya ditempati satu janji temu.
  - 5 isian formulir, dengan `riwayatKonseling` opsional dan `tingkatUrgensi` REGULER/MENDESAK.
  - `persetujuanLayanan` dan `persetujuanPada`.
  - Status MENUNGGU_KONFIRMASI/DITERIMA/DITOLAK/DIBATALKAN/DIJADWALKAN_ULANG.
  - Penanda `pengingatH1Terkirim` dan `pengingat30MenitTerkirim`.
- **Notifikasi:** `penerimaId`, `janjiTemuId`, jenis PERUBAHAN_STATUS/PENGINGAT_H1/PENGINGAT_30_MENIT, `statusBaru`, `judul`, `isi`, salinan tanggal/jam sesi, dan `tampilPada`.
- **CaseNote:** `janjiTemuId`, `konselorId`, `mahasiswaId`, `tanggalSesi` (disalin saat catatan disimpan), dan `isi`. Riwayat diurutkan dari tanggal sesi paling lama.

Aturan yang dijelaskan di Bagian 5:
- Peran pada setiap relasi.
- Validasi jam slot dan rumus bentrok.
- Tabel transisi status slot dan janji temu, lengkap dengan syarat, perubahan dalam satu transaksi, dan FR terkait.
- Konsistensi: slot Terpesan jika dan hanya jika ada tepat satu janji temu yang menempatinya.
- Hak akses baca dan definisi Konselor yang menangani.
- Algoritme pengingat beserta pencegahan duplikat.
- Alur verifikasi case notes.

Enum disimpan sebagai TEXT yang divalidasi Zod dan TypeScript, karena SQLite tidak punya enum bawaan. Di docs/asumsi-ai.md, asumsi 52 diperbarui: kata sandi khusus disimpan di kolom terpisah, dengan nilai *seed* sama dengan kata sandi login. Ditambahkan juga kelompok J berisi asumsi 66–70:
- A-66: penyimpanan tanggal/jam WIB tanpa slot lintas tengah malam.
- A-67: isian formulir disalin ke janji temu.
- A-68: tanggal sesi case notes disalin saat disimpan.
- A-69: penanda pengingat atomik yang di-reset saat jadwal ulang.
- A-70: program studi M3 pada *seed* = Psikologi.

Total asumsi menjadi 70. Tidak ada file kode yang dibuat.
Hasil    : Berhasil

### Prompt 3 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Membangun fondasi proyek (Next.js, Prisma + SQLite, seed data uji) sesuai docs/teknologi.md dan docs/model-data.md
Prompt   :
Sekarang bangun fondasi proyek aplikasi web sesuai docs/teknologi.md dan docs/model-data.md langsung di root direktori repositori ini (JANGAN menghapus atau mengubah file di dalam folder docs/, kecuali menambahkan catatan ke docs/log-prompt.md). Lakukan hal berikut: 1. Inisialisasi proyek Next.js App Router dengan TypeScript, Tailwind CSS, Lucide React, dan Zod. 2. Konfigurasikan Prisma ORM dengan database SQLite lokal (file prisma/dev.db) sesuai seluruh entitas dan relasi di docs/model-data.md. 3. Buat skrip seeding (prisma/seed.ts) yang mengisi data akun kampus dan data awal untuk pengujian Acceptance Criteria di Subbab 3.2 SRS: - Mahasiswa: M1 (Mahasiswa M1), M2 (Mahasiswa M2), M3 (Mahasiswa M3) dengan akun kampus dan kata sandi yang terdokumentasi jelas. - Konselor: K1 (Konselor K1) dan K2 (Konselor K2) dengan akun kampus, kata sandi masuk, serta kata sandi khusus untuk membuka Case Notes. - Beberapa contoh slot ketersediaan dan janji temu pada Desember 2026 (termasuk tanggal 3, 10, 11, dan 14 Desember 2026) agar seluruh skenario UC-01 sampai UC-10 bisa langsung diuji. 4. Jalankan migrasi/push skema Prisma dan jalankan seeding database sampai berhasil tanpa error. 5. Setelah selesai, tambahkan entri baru "### Prompt 3 · 12 Desember 2026 · Rasya · Claude Code" beserta Tujuan, Prompt, Ringkasan respons, dan Hasil ke bagian paling bawah file docs/log-prompt.md.
Ringkasan respons:
AI membangun fondasi proyek di root repositori tanpa mengubah file lain di docs/:
- **Inisialisasi:** proyek dibuat dengan create-next-app (Next.js 16.5.1 App Router, React 19, TypeScript strict, Tailwind CSS 4, ESLint, folder src/), lalu dipasang lucide-react, zod, bcryptjs, @prisma/client 7.10.1, @prisma/adapter-libsql 7.10.1, prisma 7.10.1 (dikunci ke versi stabil karena tag `latest` di npm menunjuk ke 8.0.0-rc), tsx, dan dotenv.
- **Prisma:** Prisma 7 mewajibkan driver adapter. AI memilih @prisma/adapter-libsql karena memakai binary siap pakai tanpa kompilasi C++, sedangkan better-sqlite3 mungkin harus dikompilasi untuk Node 26. Konfigurasi ada di prisma.config.ts (bawaan `file:./prisma/dev.db` dan perintah seed). prisma/schema.prisma memuat 5 model sesuai docs/model-data.md:
  - **Pengguna:** termasuk `kataSandiKhususHash`.
  - **Slot:** dengan constraint unik (konselorId, tanggal, jamMulai).
  - **JanjiTemu:** dengan `slotTerisiId` unik, `slotSebelumnyaId`, 5 isian formulir, persetujuan layanan, status, dan dua penanda pengingat.
  - **Notifikasi** dan **CaseNote.**
  Semua enum disimpan sebagai String, semua relasi memakai onDelete Restrict, dan indeks dibuat sesuai rancangan. Prisma Client dihasilkan ke src/generated/prisma (di-gitignore; dibuat otomatis lewat postinstall).
- **Kode pendukung:**
  - src/lib/domain.ts: nilai enum, label tampilan, skema Zod, serta konversi jam ↔ menit.
  - src/lib/prisma.ts: satu instance PrismaClient dengan adapter libsql.
  - Layout dan halaman awal diganti dengan halaman sementara berbahasa Indonesia; font Google dilepas agar tidak ada permintaan ke pihak ketiga (NFR-03, A-64).
- **Seed (prisma/seed.ts):** mengosongkan lalu mengisi ulang semua tabel, sehingga bisa dijalankan berkali-kali.
  - 5 akun: m1, m2, m3, k1, k2. Kata sandi masuk `password123`; kata sandi khusus Case Notes untuk K1 dan K2 juga `password123` (kolom terpisah, sesuai A-52).
  - 14 slot pada 3, 10, 11, 14, dan 15 Desember 2026.
  - 7 janji temu: 3 Diterima (M1 3 Des, M1 10 Des, M2 14 Des) dan 4 pengajuan Menunggu konfirmasi (P1 M1 Reguler, P2 M2 Mendesak, P3 M3 Reguler pada slot K1; P4 M3 Mendesak pada slot K2).
  - 1 case notes K1 untuk M1 pada sesi 3 Desember.
  - Di akhir, seed memeriksa aturan konsistensi slot Terpesan ↔ janji temu yang menempatinya.
- **Perintah yang dijalankan:** `npx prisma db push` berhasil membuat prisma/dev.db, dan `npm run seed` berhasil dua kali berturut-turut ("5 pengguna, 14 slot, 7 janji temu, 1 case notes, 0 notifikasi").
- **Verifikasi tambahan:**
  - Hash kata sandi benar.
  - Urutan pengajuan K1: Mendesak M2, lalu Reguler M1, lalu Reguler M3.
  - Basis data menolak pemesanan ganda pada satu slot dan slot ganda (kode P2002).
  - Case notes terurut menurut tanggal.
  - `npm run typecheck` (diubah menjadi `next typegen && tsc --noEmit`), `npm run lint`, dan `npm run build` lolos.
  - `npm run dev` menampilkan halaman di http://localhost:3000.
- **Dokumentasi:** README.md berisi cara menjalankan, tabel akun uji, tabel slot/janji temu beserta AC yang dilayani, contoh nilai SIMULATED_NOW per skenario, dan catatan data uji SRS yang saling bertentangan (AC-08.1 vs AC-16.1 vs wireframe Pengajuan; UC-03 Alt-1 vs AC-03.1). Ditambahkan juga .env.example (DATABASE_URL, SESSION_SECRET, SIMULATED_NOW).
- **Catatan:** npm 11 menahan skrip instalasi esbuild, prisma, dan @prisma/engines (allowScripts). Skrip itu tidak disetujui karena semua perintah tetap berjalan tanpa error.
Hasil    : Berhasil

### Prompt 4 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Mengimplementasikan fitur dan antarmuka UC-01 sampai UC-06 (FR-01 s.d. FR-21, AC-01.1 s.d. AC-21.1, NFR-02, NFR-03, NFR-06, NFR-07) sesuai wireframe
Prompt   :
Implementasikan fitur lengkap dan antarmuka pengguna untuk UC-01 sampai UC-06 sesuai seluruh FR (FR-01 s.d. FR-21), Acceptance Criteria (AC-01.1 s.d. AC-21.1), NFR-02, NFR-03, NFR-06, NFR-07, dan mengikuti tata letak wireframe di docs/gambar/ (wireframemasuk.png, wireframe_dasbor.png, wireframe_kalender.png, wireframe_pilihslot.png, wireframe_formulir.png, wireframe_pengajuan.png): 1. Masuk ke Sistem & Kontrol Akses (UC-01, FR-01, FR-02, NFR-02): Halaman Masuk dengan validasi akun kampus dan kata sandi; jika salah tampilkan persis pesan "Akun atau kata sandi salah."; arahkan Mahasiswa ke Dasbor Mahasiswa (tanpa menu Kalender, Pengajuan, dan Case Notes) dan Konselor ke Dasbor Konselor – Kalender; tolak akses langsung lewat URL ke halaman milik peran lain atau milik pengguna lain (AC-N02.1, AC-N02.2). 2. Kelola Slot Ketersediaan Konselor (UC-02, FR-03 s.d. FR-07): tampilkan kalender/daftar slot milik Konselor yang sedang login per tanggal beserta statusnya (Tersedia, Terpesan, Ditutup); fitur Tambah Slot (tanggal, jam mulai, jam selesai) dengan status awal Tersedia, tolak jika jam tumpang tindih dan tampilkan persis pesan "Slot bentrok dengan jadwal yang sudah ada."; fitur "Tutup Slot" untuk slot Tersedia agar menjadi Ditutup; untuk slot Terpesan tampilkan tombol "Batalkan" dan "Jadwalkan Ulang" sebagai pengganti "Tutup Slot". 3. Pemesanan Janji Temu, Formulir & Persetujuan Layanan (UC-03, UC-04, UC-05, FR-08 s.d. FR-16): tampilkan kepada Mahasiswa hanya slot Tersedia (nama Konselor, tanggal, jam mulai, jam selesai); formulir dengan tepat 5 isian (nama, program studi, ringkasan masalah atau alasan konseling, riwayat konseling sebelumnya (opsional), tingkat urgensi Reguler/Mendesak), dilarang ada isian data orang tua atau pilihan sesi daring; validasi isian wajib dengan penanda "Wajib diisi"; tampilkan 3 pernyataan persetujuan layanan dan kotak centang "Saya telah membaca dan menyetujui persetujuan layanan ini.", tombol "Kirim Pengajuan" nonaktif selama belum dicentang; saat dikirim simpan janji temu "Menunggu konfirmasi" dan ubah slot menjadi "Terpesan"; jika slot sudah lebih dulu dipesan Mahasiswa lain, tolak dan tampilkan persis pesan "Slot sudah terisi. Silakan pilih slot lain." 4. Penyaringan Pengajuan oleh Konselor (UC-06, FR-17 s.d. FR-21): tampilkan daftar pengajuan "Menunggu konfirmasi" pada slot milik Konselor, "Mendesak" selalu di atas "Reguler"; tampilkan detail lengkap ke-5 isian saat pengajuan dibuka; aksi "Terima" mengubah status menjadi "Diterima" dan mengirim notifikasi in-app ke dasbor Mahasiswa; aksi "Tolak" mengubah status menjadi "Ditolak", mengembalikan slot menjadi "Tersedia", dan mengirim notifikasi in-app ke dasbor Mahasiswa. 5. Setelah selesai, tambahkan entri baru "### Prompt 4 · 12 Desember 2026 · Rasya · Claude Code" beserta Tujuan, Prompt, Ringkasan respons, dan Hasil ke bagian paling bawah file docs/log-prompt.md.
Ringkasan respons:
AI membaca dokumentasi Next.js 16.5 bawaan (node_modules/next/dist/docs: proxy, cookies, Server Actions, cacheComponents), lalu membangun fitur berikut tanpa mengubah file docs/ selain log ini:
- **Konfigurasi:** `cacheComponents` dan `partialPrefetching` bawaan template dimatikan. Dengan keduanya aktif, setiap pembacaan cookie wajib dibungkus `<Suspense>`, padahal semua halaman bergantung pada sesi; kini halaman dirender dinamis.
- **Pustaka inti (src/lib):**
  - waktu.ts: jam sistem + `SIMULATED_NOW`, perhitungan WIB, format tanggal/jam Indonesia.
  - sesi.ts: cookie HTTP-only bertanda tangan HMAC-SHA256 dari `node:crypto`, berlaku 8 jam.
  - auth.ts: Data Access Layer; pengguna belum masuk diarahkan ke /masuk, peran diperiksa.
  - validasi.ts: skema Zod bersama untuk klien dan server.
  - layanan/slot.ts, layanan/janji-temu.ts, layanan/notifikasi.ts: semua aturan bisnis. Pemeriksaan bentrok di dalam transaksi; pemesanan memakai pembaruan bersyarat Tersedia→Terpesan ditambah constraint unik `slotTerisiId`; Terima/Tolak beserta notifikasi PERUBAHAN_STATUS dalam satu transaksi.
- **Halaman (src/app):**
  - /masuk: Halaman Masuk dengan pesan "Akun atau kata sandi salah."; akun tak terdaftar mendapat pesan yang sama (A-3); pengguna yang sudah masuk diarahkan ke dasbornya (A-6).
  - Kelompok (mahasiswa): /dasbor (tabel Janji Temu Saya + panel Notifikasi), /pesan (Pilih Slot 14 hari, hanya slot Tersedia yang belum lewat), /pesan/[slotId] (formulir 5 isian dan persetujuan layanan; "Wajib diisi" per isian; tombol "Kirim Pengajuan" nonaktif sampai dicentang), /janji-temu/[id].
  - Kelompok (konselor): /kalender (kalender bulan Senin–Minggu dengan titik penanda dan navigasi bulan, Tambah Slot, kartu slot berstatus, Tutup Slot untuk slot Tersedia, Batalkan/Jadwalkan Ulang untuk slot Terpesan, panel Notifikasi), /pengajuan dan /pengajuan/[id] (daftar Mendesak di atas Reguler, detail 5 isian, Terima/Tolak), /case-notes (menu dan kontrol akses saja; fitur UC-10 menyusul).
  - Layout tiap kelompok dan setiap halaman/aksi memeriksa peran. Akses lintas peran → "Anda tidak memiliki akses ke halaman ini."; pengajuan Konselor lain → "Anda tidak memiliki akses ke pengajuan ini."; janji temu Mahasiswa lain → "Anda tidak memiliki akses ke janji temu ini."
  - Tombol Keluar ditambahkan di header (A-5).
- **Keputusan di luar lingkup prompt ini:**
  - Tombol Batalkan/Jadwalkan Ulang tampil sesuai FR-07, tetapi nonaktif karena UC-07 (FR-22 s.d. FR-25) belum dibangun. Untuk pengajuan Menunggu konfirmasi tersedia tautan ke menu Pengajuan (A-22).
  - Halaman /case-notes masih berupa penanda.
- **Pengujian:**
  - `npm run uji` (scripts/uji-ac.ts): 21/21 kasus lulus di lapisan layanan pada basis data sementara, mencakup AC-03.1, AC-04.1, AC-05.1, AC-06.1, AC-08.1, AC-11.1, AC-11.2, AC-13.1, AC-14.1 s.d. AC-21.1, AC-N02.2, A-16 s.d. A-19, A-25, pengiriman serentak untuk satu slot, dan konsistensi slot.
  - `npm run uji:http` (scripts/uji-http.ts): 16/16 kasus lulus terhadap server dev dengan jam simulasi 8 Des 2026 15.00. Cakupannya: AC-N02.1 (semua halaman → /masuk, cookie palsu ditolak), AC-01.1, AC-01.2, AC-03.1, AC-07.1, AC-08.1, AC-09.1, AC-10.1, AC-12.1, AC-13.1, AC-17.1, AC-18.1, AC-N02.2, akses lintas peran, dan NFR-03 (tidak ada sumber daya dari luar).
  - Uji end-to-end sementara yang memanggil keenam Server Action lewat HTTP (protokol Next-Action): 22 pemeriksaan lulus, termasuk login benar/salah, pengiriman formulir, pemesanan ganda, Tambah/Tutup Slot, Terima/Tolak beserta notifikasi di dasbor Mahasiswa, penolakan aksi Konselor yang dipanggil Mahasiswa, dan Keluar.
  - `npm run typecheck`, `npm run lint`, dan `npm run build` lolos; log server dev bebas error.
  - Interaksi murni di peramban (misalnya centang persetujuan yang mengaktifkan tombol, AC-13.2) tidak bisa diuji otomatis karena ekstensi Chrome tidak dipasang, sehingga perlu dicoba manual.
  - Setelah pengujian, prisma/dev.db dikembalikan ke data awal dengan `npm run seed`.
- **Dokumentasi:** README.md ditambah tabel halaman per peran dan perintah pengujian.
Hasil    : Berhasil

### Prompt 5 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Mengimplementasikan fitur dan antarmuka UC-07 sampai UC-10 (FR-22 s.d. FR-34, AC-22.1 s.d. AC-34.2, NFR-01, NFR-03, NFR-04, NFR-05) sesuai wireframe, beserta panel Simulasi Waktu Sistem untuk pengujian
Prompt   :
Implementasikan fitur lengkap dan antarmuka pengguna untuk UC-07 sampai UC-10 sesuai seluruh FR (FR-22 s.d. FR-34), Acceptance Criteria (AC-22.1 s.d. AC-34.2), NFR-01, NFR-03, NFR-04, NFR-05, dan mengikuti tata letak wireframe di docs/gambar/ (wireframe_reskedul.png, wireframe_dasbor.png, wireframe_casenotes.png): 1. Pembatalan H-2 & Penjadwalan Ulang oleh Konselor (UC-07, FR-22 s.d. FR-25, NFR-05): - Batas H-2 adalah pukul 23.59 pada 2 hari kalender sebelum tanggal sesi (contoh: sesi Kamis 10 Des 2026 memiliki batas H-2 Selasa 8 Des 2026 pukul 23.59). - Jika Konselor memilih "Batalkan" sebelum batas H-2 terlewati, ubah status janji temu menjadi "Dibatalkan", ubah status slot lama menjadi "Ditutup", dan kirim notifikasi in-app ke Mahasiswa. - Jika Konselor memilih "Batalkan" setelah batas H-2 terlewati, tolak pembatalan dan tampilkan persis pesan: "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang." - Pada fitur "Jadwalkan Ulang", tampilkan pilihan slot berstatus Tersedia lain milik Konselor tersebut. Saat disimpan ("Simpan Jadwal Baru"), pindahkan janji temu ke slot baru dengan status "Dijadwalkan ulang", ubah slot baru menjadi "Terpesan", ubah slot lama menjadi "Ditutup", dan kirim notifikasi in-app berisi status baru, tanggal, dan jam sesi ke dasbor Mahasiswa. 2. Dasbor Mahasiswa & Pengingat Jadwal H-1 / 30 Menit (UC-08, UC-09, FR-26 s.d. FR-30, NFR-04): - Dasbor Mahasiswa menampilkan daftar janji temu miliknya beserta status terkini dan panel notifikasi in-app (perubahan status serta pengingat). - Implementasikan pengecekan otomatis notifikasi pengingat in-app untuk semua janji temu aktif (status "Diterima" atau "Dijadwalkan ulang") pada dua titik waktu: pukul 00.00 pada H-1 dan 30 menit sebelum jam mulai sesi, yang muncul di dasbor Mahasiswa dan Konselor terkait. - Lewatkan pengingat jika janji temu sudah berstatus "Dibatalkan" atau sudah pindah ke jadwal baru. - Sediakan panel kontrol "Simulasi Waktu Sistem (Mode Pengujian)" di bilah atas atau footer aplikasi agar penguji dapat mensimulasikan tanggal dan jam sistem (misalnya Selasa 8 Des 2026 15.00, Rabu 9 Des 2026 00.00, Kamis 10 Des 2026 09.30) untuk menguji aturan batas H-2 serta pemicu pengingat H-1 dan 30 menit secara langsung. 3. Case Notes Terproteksi Kata Sandi Khusus (UC-10, FR-31 s.d. FR-34, NFR-01): - Menu Case Notes hanya menampilkan daftar klien yang pernah atau sedang ditangani oleh Konselor yang login. Tolak akses jika Konselor lain atau Mahasiswa mengakses halaman/API case notes klien lain. - Setiap kali Konselor membuka case notes seorang klien, wajib minta "kata sandi khusus" terlebih dahulu sebelum isi catatan ditampilkan. Jika salah, tampilkan persis pesan: "Kata sandi salah." - Setelah kata sandi khusus benar, tampilkan riwayat case notes klien tersebut terurut berdasarkan tanggal sesi (dari sesi terlama ke terbaru) beserta formulir untuk menulis dan menyimpan catatan sesi baru ("Simpan Catatan"). 4. Privasi Data / UU PDP (NFR-03): - Pastikan aplikasi berjalan sepenuhnya secara lokal tanpa mengirim permintaan jaringan atau data pribadi klien ke layanan pihak ketiga mana pun. 5. Setelah selesai, tambahkan entri baru "### Prompt 5 · 12 Desember 2026 · Rasya · Claude Code" beserta Tujuan, Prompt, Ringkasan respons, dan Hasil ke bagian paling bawah file docs/log-prompt.md.
Ringkasan respons:
AI melanjutkan fondasi Prompt 4 dan membangun fitur berikut tanpa mengubah file docs/ selain log ini:
- **Jam sistem & Mode Pengujian (A-12):**
  - src/lib/waktu.ts kini membaca jam dengan urutan: panel Mode Pengujian, lalu `SIMULATED_NOW`, lalu jam asli. File itu juga menyediakan `batasH2()` (23.59.59 WIB pada H-2).
  - Panel "Simulasi Waktu Sistem (Mode Pengujian)" tampil di footer setiap halaman: pilihan tanggal-jam, tombol cepat 8 Des 15.00 / 9 Des 00.00 / 10 Des 00.00 / 10 Des 09.30, dan "Kembali ke jam asli".
  - Waktu simulasi disimpan di file lokal .waktu-simulasi.json (diabaikan git) sehingga berlaku sama untuk Mahasiswa dan Konselor. Panel bisa disembunyikan dengan `MODE_PENGUJIAN="false"`.
- **UC-07 Pembatalan & Penjadwalan Ulang (src/lib/layanan/janji-temu.ts):**
  - `batalkanJanjiTemu`: hanya untuk janji temu aktif milik Konselor; lewat batas H-2 ditolak dengan pesan persis "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang." Bila diterima: status Dibatalkan, slot lama Ditutup, notifikasi status ke Mahasiswa. Semua dalam satu transaksi.
  - `jadwalkanUlangJanjiTemu`: slot baru harus Tersedia, milik Konselor yang sama, dan belum lewat. Slot baru dikunci secara atomik menjadi Terpesan, slot lama Ditutup, status Dijadwalkan ulang, penanda pengingat di-reset, notifikasi memuat jadwal lama dan jadwal baru (status, tanggal, jam). Boleh setelah H-2 dan berulang (A-39, A-40); ditolak bila sesi sudah dimulai (A-45).
  - Kalender Konselor: tombol Batalkan dan Jadwalkan Ulang aktif pada janji temu aktif. Batalkan meminta konfirmasi; bila ditolak karena H-2, dialog menawarkan Jadwalkan Ulang. Dialog "Jadwalkan Ulang Janji Temu" berisi jadwal saat ini, pilihan radio slot Tersedia, "Simpan Jadwal Baru", dan "Kembali" (wireframe_reskedul). Tombol tetap nonaktif untuk pengajuan Menunggu konfirmasi dan sesi yang sudah dimulai.
- **UC-08/UC-09 Notifikasi & Pengingat (src/lib/layanan/notifikasi.ts):**
  - `prosesPengingat()` dijalankan setiap kali panel notifikasi dimuat (dasbor Mahasiswa dan Kalender Konselor, A-11).
  - Pengingat H-1 (mulai 00.00 sehari sebelum sesi) dan 30 menit sebelum jam mulai dibuat untuk janji temu Diterima/Dijadwalkan ulang yang belum dimulai, masing-masing untuk Mahasiswa dan Konselor.
  - Penanda pengingat diubah secara atomik dengan syarat slot masih sama, sehingga tidak ada duplikat dan jadwal lama yang dipindah atau dibatalkan dilewati (FR-30).
- **UC-10 Case Notes (src/lib/layanan/case-notes.ts):**
  - Menu /case-notes hanya mendaftar klien yang pernah atau sedang ditangani (janji temu Diterima/Dijadwalkan ulang/Dibatalkan pada slot Konselor).
  - /case-notes/[mahasiswaId] menolak Konselor lain dengan "Anda tidak memiliki akses ke case notes ini." sebelum formulir kata sandi ditampilkan. Mahasiswa ditolak di tingkat peran (halaman dan Server Action).
  - Kata sandi khusus dibandingkan dengan bcrypt setiap kali halaman dibuka; salah → "Kata sandi salah." Isi case notes baru dikirim ke peramban setelah verifikasi.
  - Token verifikasi HMAC 15 menit, terikat pada pasangan Konselor–klien dan hanya disimpan di memori halaman (A-53).
  - Riwayat terurut tanggal sesi lalu waktu simpan. Formulir catatan sesi baru memilih janji temu aktif terdekat, dengan "Simpan Catatan" dan validasi "Wajib diisi" (maks. 5000 karakter); tanggal sesi disalin dari slot.
- **NFR-03:**
  - Tidak ada font, skrip, gambar, atau API pihak ketiga; tidak ada `fetch` keluar di kode aplikasi; data tersimpan di SQLite lokal.
  - .env/.env.example menambahkan `NEXT_TELEMETRY_DISABLED=1` dan `CHECKPOINT_DISABLE=1` untuk mematikan telemetri alat pengembang Next.js dan Prisma.
- **Pengujian:**
  - `npm run uji`: 51/51 kasus lulus (30 kasus baru). Mencakup AC-22.1, AC-23.1, AC-24.1, AC-25.1, AC-26.1, AC-27.1, AC-28.1, AC-28.2, AC-29.1, AC-30.1, AC-31.1 s.d. AC-34.2, AC-N01.1, AC-N04.1 (jam berjalan per menit dari 9 Des 00.00 sampai 10 Des 13.00 → 6 dari 6 pengingat, 12 baris tanpa duplikat), AC-N05.1, batas tepat 23.59/00.00, jadwal ulang serentak ke slot yang sama, serta prioritas waktu panel. Setiap skenario dimulai dari seed segar.
  - `npm run uji:http`: 22/22 kasus lulus. Mencakup tombol UC-07 di kalender, panel simulasi, dasbor AC-27.1, daftar klien case notes, AC-31.1 (isi catatan tidak ada di HTML sebelum verifikasi), AC-34.2/AC-N01.1 lewat menu dan alamat langsung, serta NFR-03 untuk halaman case notes.
  - Uji end-to-end sementara Server Action UC-07 s.d. UC-10 lewat HTTP: 15 pemeriksaan lulus, termasuk menggeser jam lewat aksi panel. Uji end-to-end Prompt 4 diulang: 22 pemeriksaan tetap lulus.
  - `npm run typecheck`, `npm run lint`, dan `npm run build` lolos tanpa peringatan; log server dev bebas error.
  - Setelah pengujian, prisma/dev.db dikembalikan ke data awal dan waktu simulasi dihapus.
- **Catatan:**
  - Pengingat dibuat saat dasbor dibuka pada atau setelah waktu pemicu (tanpa penjadwal latar). Maka pada AC-28.2/AC-30.1 pembatalan atau jadwal ulang perlu dilakukan sebelum jam dimajukan ke 9 Des.
  - Interaksi murni di peramban (dialog, konfirmasi, panel simulasi) belum diuji manual karena ekstensi Chrome tidak dipasang; logika di baliknya sudah diuji lewat HTTP.
- **Dokumentasi:** README.md diperbarui dengan tabel fitur UC-07 s.d. UC-10, aturan bisnis, cara memakai panel Mode Pengujian, dan jumlah uji.
Hasil    : Berhasil

### Prompt 6 · 12 Desember 2026 · Rasya · Claude Code
Tujuan   : Memeriksa seluruh kode aplikasi (build/typecheck), menyusun README.md lengkap, dan memastikan .gitignore sesuai
Prompt   :
Lakukan pemeriksaan menyeluruh pada seluruh kode aplikasi: 1. Jalankan build/typecheck (npm run build atau npx tsc --noEmit) dan perbaiki jika ada error TypeScript, Prisma, atau Next.js. 2. Buat file README.md lengkap di root proyek yang memuat: - Identitas sistem dan anggota Kelompok Topik 5 (Muhammad Hafidz Al Ahad, Malik Afif Buwono, Rasya Raihannabil). - Ringkasan teknologi yang digunakan (sesuai docs/teknologi.md). - Langkah instalasi, migrasi database, seeding, dan cara menjalankan aplikasi di lokal. - Tabel daftar seluruh akun uji hasil seeding (M1, M2, M3, K1, K2) lengkap dengan username, kata sandi masuk, dan kata sandi khusus Case Notes. - Panduan singkat penggunaan Simulasi Waktu Sistem untuk menguji batas pembatalan H-2 dan pengingat H-1 / 30 menit. 3. Pastikan .gitignore sudah mengecualikan node_modules dan .next (jangan mengecualikan prisma/dev.db jika dibutuhkan agar database uji siap pakai, atau jelaskan perintah npx prisma db seed di README). 4. Setelah selesai, tambahkan entri baru "### Prompt 6 · 12 Desember 2026 · Rasya · Claude Code" beserta Tujuan, Prompt, Ringkasan respons, dan Hasil ke bagian paling bawah file docs/log-prompt.md.
Ringkasan respons:
- **Pemeriksaan kode:**
  - `npm run typecheck` (next typegen + tsc --noEmit), `npm run lint`, dan `npm run build` lolos tanpa error maupun peringatan TypeScript, Prisma, atau Next.js; tidak ada kode yang perlu diperbaiki.
  - Alur instalasi dari nol diuji pada basis data sementara: `npx prisma db push` lalu `npx prisma db seed` berhasil (5 pengguna, 14 slot, 7 janji temu, 1 case notes).
  - `npm run uji` diulang: 51/51 kasus lulus.
- **README.md ditulis ulang lengkap:**
  - Identitas sistem dan anggota Kelompok Topik 5 (Muhammad Hafidz Al Ahad, Malik Afif Buwono, Rasya Raihannabil).
  - Tabel teknologi sesuai docs/teknologi.md.
  - Langkah instalasi (npm install, salin .env.example, `npx prisma db push`, `npx prisma db seed`, `npm run dev`) beserta tabel perintah.
  - Tabel akun uji M1, M2, M3, K1, K2 dengan nama pengguna, kata sandi masuk, dan kata sandi khusus Case Notes.
  - Panduan Simulasi Waktu Sistem langkah demi langkah untuk batas pembatalan H-2, Jadwalkan Ulang, pengingat H-1 / 30 menit, dan pengingat yang dilewati setelah batal/jadwal ulang, plus padanan nilai `SIMULATED_NOW`.
  - Tabel data awal, catatan konflik data uji di SRS, cara menjalankan pengujian otomatis, struktur folder, dan pemecahan masalah.
- **.gitignore:**
  - Sudah mengecualikan `/node_modules` dan `/.next/`.
  - `prisma/dev.db` tetap dikecualikan karena file biner mudah konflik antaranggota; sebagai gantinya README menjelaskan `npx prisma db push` dan `npx prisma db seed` untuk menyiapkan database uji.
  - `.waktu-simulasi.json` dan `.env` juga dikecualikan, sedangkan `.env.example` ikut disimpan.
- File di docs/ selain log ini tidak diubah.
Hasil    : Berhasil

### Prompt 7 · 16 Desember 2026 · Malik · Claude Code
Tujuan   : Memeriksa seluruh kode aplikasi terhadap docs/SRS.md (UC-01 s.d. UC-10, FR-01 s.d. FR-34, Acceptance Criteria, NFR-01 s.d. NFR-07) dan menyusun rekapitulasi status implementasi tanpa mengubah kode aplikasi atau database
Prompt   :
Periksa seluruh kode aplikasi saat ini dan bandingkan dengan semua kebutuhan di docs/SRS.md (UC-01 s.d. UC-10, FR-01 s.d. FR-34, Acceptance Criteria, dan NFR-01 s.d. NFR-07). JANGAN mengubah kode aplikasi atau database. Lakukan hal berikut: 1. Buat file docs/rekap-ai.md berisi tabel rekapitulasi status implementasi seluruh FR dan NFR dengan kolom: | Kode Kebutuhan | Deskripsi Singkat | Status | Lokasi File & Bukti Uji | Asumsi / Catatan | (Isi kolom Status dengan: Terpenuhi / Sebagian / Belum). 2. Tambahkan satu baris catatan baru pada tabel di bagian paling bawah docs/asumsi-ai.md yang menjelaskan bahwa panel Simulasi Waktu Sistem pada footer merupakan alat bantu pengujian lokal (test harness) untuk verifikasi NFR-04 dan NFR-05, bukan fitur bisnis di SRS, dan akan dinonaktifkan pada tahap M5. 3. Setelah selesai, tambahkan entri "### Prompt 7 · 16 Desember 2026 · Malik · Claude Code" beserta Tujuan, Prompt, Ringkasan respons, dan Hasil ke bagian paling bawah file docs/log-prompt.md.
Ringkasan respons:
- **Pemeriksaan kode:**
  - AI membaca lapisan layanan (src/lib/layanan/slot.ts, janji-temu.ts, notifikasi.ts, case-notes.ts), autentikasi dan sesi (src/lib/auth.ts, src/lib/sesi.ts, src/app/actions/sesi.ts), utilitas waktu (src/lib/waktu.ts, src/lib/waktu-simulasi.ts), seluruh halaman Mahasiswa dan Konselor, serta skrip uji scripts/uji-ac.ts dan scripts/uji-http.ts.
  - Setiap FR dan NFR dicocokkan dengan fungsi, nomor baris, pesan persis dari SRS, dan kasus uji yang membuktikannya.
- **Pengujian ulang:**
  - `npm run uji` dijalankan ulang: 51/51 kasus lulus. Skrip memakai basis data SQLite sementara di folder temp, sehingga prisma/dev.db tidak berubah. `git status` tetap bersih sebelum dan sesudah pengujian.
  - Setelah pengguna meminta server dev dijalankan ulang, `npm run uji:http` dijalankan: 22/22 kasus lulus. Server dev (`npm run dev`, jam simulasi `SIMULATED_NOW` 8 Des 2026 15.00 diberikan lewat variabel lingkungan) dan pengujian memakai salinan prisma/dev.db yang di-seed ulang di folder sementara, sehingga prisma/dev.db dan .env tidak berubah.
- **docs/rekap-ai.md (file baru):**
  - Tabel rekap 34 FR dan 7 NFR dengan kolom yang diminta, ringkasan per use case UC-01 s.d. UC-10, dan daftar tindak lanjut M5.
  - Hasil: 40 Terpenuhi, 1 Sebagian, 0 Belum. Seluruh FR-01 s.d. FR-34 Terpenuhi.
  - NFR-06 berstatus Sebagian karena uji kegunaan AC-N06.1 dengan pengguna baru belum dilakukan.
  - Catatan bukti yang belum lengkap: AC-02.1 dan AC-13.2 belum punya kasus uji otomatis. AC-N03.1 (rekam lalu lintas jaringan) dan AC-N07.1 (seluruh skenario di peramban) belum diuji manual.
  - Temuan: aksi `setelWaktuSimulasi` (src/app/actions/waktu.ts) tidak memeriksa login/peran. Selama Mode Pengujian aktif, siapa pun bisa memundurkan jam sistem dan melewati batas H-2 (NFR-05).
- **docs/asumsi-ai.md:**
  - Ditambahkan asumsi No. 71 di tabel J. Isinya: panel Simulasi Waktu Sistem pada footer adalah alat bantu pengujian lokal (*test harness*) untuk verifikasi NFR-04 dan NFR-05, bukan fitur bisnis di SRS, dan akan dinonaktifkan pada tahap M5.
- Kode aplikasi (src/, prisma/, scripts/) dan database tidak diubah.
Hasil    : Berhasil
