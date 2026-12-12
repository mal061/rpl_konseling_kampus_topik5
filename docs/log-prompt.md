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
