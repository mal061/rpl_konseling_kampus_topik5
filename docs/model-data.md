# Model Data — Sistem Layanan Konseling Kampus

Dokumen ini merancang struktur basis data versi 1.0 berdasarkan `docs/SRS.md`, `docs/teknologi.md`, `docs/asumsi-ai.md`, dan wireframe di `docs/gambar/`. Dokumen ini belum berisi kode. Skema Prisma akan ditulis pada tahap implementasi dengan mengikuti rancangan ini.

Rujukan pada dokumen ini: **FR-nn** / **NFR-nn** / **AC-nn.m** dari SRS dan **A-nn** = asumsi nomor nn di `docs/asumsi-ai.md`.

## 1. Prinsip rancangan

| No | Prinsip | Alasan |
|---|---|---|
| 1 | Basis data: SQLite (file lokal `dev.db`) melalui Prisma ORM. | `teknologi.md` |
| 2 | Nama tabel dan kolom memakai bahasa Indonesia dalam bentuk camelCase, sama dengan istilah glosarium SRS. | Istilah di kode, SRS, dan antarmuka tetap sama. |
| 3 | Nilai enum disimpan sebagai `TEXT` berisi kode huruf kapital (misalnya `MENUNGGU_KONFIRMASI`). Nilai yang sah dijaga oleh satu modul konstanta TypeScript (tipe *union*) dan skema Zod. | SQLite tidak punya tipe enum bawaan, dan dukungan enum Prisma untuk SQLite bergantung pada versi Prisma. `TEXT` dengan validasi aplikasi berjalan di semua versi. |
| 4 | ID setiap baris adalah `TEXT` berisi CUID yang dibuat Prisma (`@default(cuid())`). | ID tidak berurutan, sehingga alamat seperti `/pengajuan/[id]` tidak bisa ditebak (NFR-02). |
| 5 | Tanggal sesi disimpan sebagai `TEXT` `YYYY-MM-DD` dan jam sebagai `INTEGER` menit sejak pukul 00.00, keduanya dalam **WIB** (A-10). Cap waktu sistem (`dibuatPada` dan sejenisnya) disimpan sebagai `DATETIME` (UTC). | Tanggal dan jam sesi adalah "waktu dinding" kampus. Bentuk ini membuat pemeriksaan bentrok, pengurutan, dan perhitungan H-1/H-2 sederhana tanpa masalah konversi zona waktu. |
| 6 | Tidak ada penghapusan data. Semua relasi memakai `onDelete: Restrict`. | SRS tidak punya fitur hapus (A-20, A-56), dan riwayat klien harus tetap utuh. |
| 7 | Constraint yang tidak bisa dibuat di SQLite lewat Prisma (CHECK, unik bersyarat) dijaga di lapisan aplikasi di dalam transaksi. Bagian 5 merinci setiap aturan dan tempat penjagaannya. | Prisma tidak membuat CHECK constraint, dan `npx prisma db push` tidak menjalankan SQL manual. |
| 8 | Sesi login disimpan pada HTTP-only cookie yang ditandatangani (A-5, A-62), bukan di tabel. | `teknologi.md`; tidak butuh tabel sesi. |

## 2. Diagram relasi entitas

```mermaid
erDiagram
    Pengguna ||--o{ Slot : "memiliki (Konselor)"
    Pengguna ||--o{ JanjiTemu : "memesan (Mahasiswa)"
    Slot ||--o{ JanjiTemu : "slot saat ini"
    Slot ||--o| JanjiTemu : "ditempati (slotTerisiId)"
    Slot ||--o{ JanjiTemu : "slot sebelumnya (slotSebelumnyaId)"
    Pengguna ||--o{ Notifikasi : "menerima"
    JanjiTemu ||--o{ Notifikasi : "tentang"
    JanjiTemu ||--o{ CaseNote : "dicatat untuk"
    Pengguna ||--o{ CaseNote : "menulis (Konselor)"
    Pengguna ||--o{ CaseNote : "tentang klien (Mahasiswa)"

    Pengguna {
        TEXT id PK
        TEXT namaPengguna UK
        TEXT kataSandiHash
        TEXT peran
        TEXT namaLengkap
        TEXT programStudi "null untuk Konselor"
        TEXT kataSandiKhususHash "null untuk Mahasiswa"
        DATETIME dibuatPada
    }
    Slot {
        TEXT id PK
        TEXT konselorId FK
        TEXT tanggal "YYYY-MM-DD WIB"
        INTEGER jamMulai "menit"
        INTEGER jamSelesai "menit"
        TEXT status
        DATETIME dibuatPada
        DATETIME diperbaruiPada
    }
    JanjiTemu {
        TEXT id PK
        TEXT mahasiswaId FK
        TEXT slotId FK
        TEXT slotTerisiId FK_UK "null bila tidak menempati slot"
        TEXT slotSebelumnyaId FK "null"
        TEXT nama
        TEXT programStudi
        TEXT ringkasanMasalah
        TEXT riwayatKonseling "null"
        TEXT tingkatUrgensi
        BOOLEAN persetujuanLayanan
        DATETIME persetujuanPada
        TEXT status
        BOOLEAN pengingatH1Terkirim
        BOOLEAN pengingat30MenitTerkirim
        DATETIME dibuatPada
        DATETIME diperbaruiPada
    }
    Notifikasi {
        TEXT id PK
        TEXT penerimaId FK
        TEXT janjiTemuId FK
        TEXT jenis
        TEXT statusBaru "null kecuali PERUBAHAN_STATUS"
        TEXT judul
        TEXT isi
        TEXT tanggalSesi
        INTEGER jamMulaiSesi
        DATETIME tampilPada
    }
    CaseNote {
        TEXT id PK
        TEXT janjiTemuId FK
        TEXT konselorId FK
        TEXT mahasiswaId FK
        TEXT tanggalSesi "YYYY-MM-DD"
        TEXT isi
        DATETIME dibuatPada
    }
```

## 3. Nilai enum

Kolom "Label tampilan" berisi teks yang tampil di antarmuka, persis seperti istilah glosarium SRS.

### 3.1 `Peran` (kolom `Pengguna.peran`)

| Kode | Label tampilan | Keterangan |
|---|---|---|
| `MAHASISWA` | Mahasiswa | Memesan janji temu (FR-08 s.d. FR-16). |
| `KONSELOR` | Konselor | Mencakup Konselor Mahasiswa dan Konselor Ahli (keputusan lingkup 5, A-9). |

### 3.2 `StatusSlot` (kolom `Slot.status`)

| Kode | Label tampilan | Arti |
|---|---|---|
| `TERSEDIA` | Tersedia | Bisa dipesan; tampil kepada Mahasiswa bila waktunya belum lewat (FR-08, A-25). |
| `TERPESAN` | Terpesan | Ditempati satu janji temu Menunggu konfirmasi atau aktif. |
| `DITUTUP` | Ditutup | Tidak tampil kepada Mahasiswa dan tidak bisa dibuka kembali (A-20). |

### 3.3 `StatusJanjiTemu` (kolom `JanjiTemu.status`)

| Kode | Label tampilan | Aktif? | Menempati slot? |
|---|---|---|---|
| `MENUNGGU_KONFIRMASI` | Menunggu konfirmasi | Tidak | Ya |
| `DITERIMA` | Diterima | Ya | Ya |
| `DIJADWALKAN_ULANG` | Dijadwalkan ulang | Ya | Ya |
| `DITOLAK` | Ditolak | Tidak | Tidak |
| `DIBATALKAN` | Dibatalkan | Tidak | Tidak |

"Aktif" mengikuti glosarium (Janji temu aktif = Diterima atau Dijadwalkan ulang). "Menempati slot" menentukan isi kolom `slotTerisiId` (Bagian 5.3).

### 3.4 `TingkatUrgensi` (kolom `JanjiTemu.tingkatUrgensi`)

| Kode | Label tampilan | Urutan di daftar pengajuan |
|---|---|---|
| `MENDESAK` | Mendesak – butuh penanganan segera | 1 (atas) |
| `REGULER` | Reguler – konsultasi biasa | 2 |

### 3.5 `JenisNotifikasi` (kolom `Notifikasi.jenis`)

| Kode | Label tampilan | Penerima | Pemicu |
|---|---|---|---|
| `PERUBAHAN_STATUS` | Status berubah | Mahasiswa pemilik janji temu | Status berubah ke Diterima, Ditolak, Dibatalkan, atau Dijadwalkan ulang (FR-26, A-46). |
| `PENGINGAT_H1` | Pengingat H-1 | Mahasiswa dan Konselor yang terlibat | Pukul 00.00 WIB pada H-1 janji temu aktif (FR-28). |
| `PENGINGAT_30_MENIT` | Pengingat 30 menit | Mahasiswa dan Konselor yang terlibat | 30 menit sebelum jam mulai janji temu aktif (FR-29). |

## 4. Entitas dan atribut

Keterangan kolom: **Wajib** = `NOT NULL`. **PK** = kunci primer, **FK** = kunci asing, **UK** = unik.

### 4.1 `Pengguna` (akun kampus)

Satu tabel menyimpan Mahasiswa dan Konselor, dibedakan oleh `peran`. Akun hanya dibuat lewat *seeding* karena tidak ada pendaftaran akun (Subbab 2.4, A-1).

| Atribut | Tipe | Wajib | Kunci | Keterangan dan validasi |
|---|---|---|---|---|
| `id` | TEXT (CUID) | Ya | PK | |
| `namaPengguna` | TEXT | Ya | UK | Nama pengguna akun kampus, huruf kecil, 3–50 karakter (contoh `m1`, `k1`). Dicocokkan tanpa membedakan huruf besar/kecil dengan menyimpannya dalam huruf kecil. |
| `kataSandiHash` | TEXT | Ya | | Hash bcryptjs dari kata sandi login (A-2). Kata sandi asli tidak pernah disimpan. |
| `peran` | TEXT (`Peran`) | Ya | | `MAHASISWA` atau `KONSELOR`. |
| `namaLengkap` | TEXT | Ya | | Nama tampilan, 1–100 karakter (contoh "Mahasiswa M1", "Konselor K1"). Untuk Mahasiswa, nilai ini mengisi otomatis isian nama di formulir (A-27). |
| `programStudi` | TEXT | Tidak | | Wajib terisi untuk `MAHASISWA` dan `NULL` untuk `KONSELOR`. Mengisi otomatis isian program studi di formulir (A-27). |
| `kataSandiKhususHash` | TEXT | Tidak | | Hash bcryptjs dari kata sandi khusus case notes (FR-31). Wajib terisi untuk `KONSELOR` dan `NULL` untuk `MAHASISWA`. Pada *seed* nilainya dibuat dari kata sandi yang sama dengan kata sandi login (A-52), tetapi disimpan terpisah agar bisa dibedakan bila tim memutuskan lain di M5. |
| `dibuatPada` | DATETIME | Ya | | `@default(now())`. |

**Indeks:** `namaPengguna` (unik).

### 4.2 `Slot` (slot ketersediaan)

| Atribut | Tipe | Wajib | Kunci | Keterangan dan validasi |
|---|---|---|---|---|
| `id` | TEXT (CUID) | Ya | PK | |
| `konselorId` | TEXT | Ya | FK → `Pengguna.id` | Pengguna yang dirujuk harus berperan `KONSELOR`. Diambil dari sesi login, tidak dari isian formulir. |
| `tanggal` | TEXT | Ya | | Format `YYYY-MM-DD` (WIB). |
| `jamMulai` | INTEGER | Ya | | Menit sejak 00.00, 0–1439 (contoh 13.00 = 780). |
| `jamSelesai` | INTEGER | Ya | | Menit sejak 00.00, 1–1439, dan harus `> jamMulai` (A-16). Slot tidak melewati tengah malam. |
| `status` | TEXT (`StatusSlot`) | Ya | | Bawaan `TERSEDIA` (FR-04). |
| `dibuatPada` | DATETIME | Ya | | `@default(now())`. |
| `diperbaruiPada` | DATETIME | Ya | | `@updatedAt`. |

**Constraint unik:** `(konselorId, tanggal, jamMulai)` sebagai pengaman dasar terhadap slot ganda. Pemeriksaan bentrok penuh (tumpang tindih) dilakukan aplikasi (Bagian 5.2).
**Indeks:** `(konselorId, tanggal)` untuk kalender Konselor (FR-03); `(status, tanggal)` untuk daftar slot Mahasiswa (FR-08).

### 4.3 `JanjiTemu` (janji temu, termasuk pengajuan)

Satu baris = satu pemesanan oleh satu Mahasiswa beserta formulir pendaftarannya. "Pengajuan" adalah janji temu berstatus `MENUNGGU_KONFIRMASI` (glosarium), jadi tidak ada tabel pengajuan terpisah.

| Atribut | Tipe | Wajib | Kunci | Keterangan dan validasi |
|---|---|---|---|---|
| `id` | TEXT (CUID) | Ya | PK | Dipakai pada alamat `/pengajuan/[id]` dan `/janji-temu/[id]` (A-35, A-50). |
| `mahasiswaId` | TEXT | Ya | FK → `Pengguna.id` | Harus berperan `MAHASISWA`. Diambil dari sesi login. |
| `slotId` | TEXT | Ya | FK → `Slot.id` | Slot saat ini. Berubah ketika janji temu dijadwalkan ulang (FR-24, A-41). Konselor yang menangani = `slot.konselorId`. |
| `slotTerisiId` | TEXT | Tidak | FK → `Slot.id`, **UK** | Sama dengan `slotId` selama status menempati slot (`MENUNGGU_KONFIRMASI`, `DITERIMA`, `DIJADWALKAN_ULANG`); `NULL` bila `DITOLAK` atau `DIBATALKAN`. Karena unik (dan SQLite membolehkan banyak `NULL`), basis data sendiri menjamin satu slot hanya ditempati satu janji temu (FR-16, glosarium "Bentrok"). |
| `slotSebelumnyaId` | TEXT | Tidak | FK → `Slot.id` | Slot sebelum penjadwalan ulang terakhir; `NULL` bila belum pernah dijadwalkan ulang. Dipakai untuk isi notifikasi "Sesi 10 Des 10.00 dijadwalkan ulang ke 11 Des 09.00" (Gambar 9, A-41). |
| `nama` | TEXT | Ya | | Isian formulir 1. Setelah dipangkas spasi: 1–100 karakter (FR-11, A-28). |
| `programStudi` | TEXT | Ya | | Isian formulir 2. 1–100 karakter. |
| `ringkasanMasalah` | TEXT | Ya | | Isian formulir 3 "Ringkasan masalah / alasan konseling". 1–1.000 karakter. |
| `riwayatKonseling` | TEXT | Tidak | | Isian formulir 4 "Riwayat konseling sebelumnya", opsional (FR-11, AC-11.2). Teks kosong/spasi disimpan sebagai `NULL`. Maksimum 1.000 karakter. |
| `tingkatUrgensi` | TEXT (`TingkatUrgensi`) | Ya | | Isian formulir 5. Tidak punya nilai bawaan (A-29). |
| `persetujuanLayanan` | BOOLEAN | Ya | | Persetujuan layanan (client consent). Selalu `true`; server menolak penyimpanan bila `false` (FR-13, A-30). |
| `persetujuanPada` | DATETIME | Ya | | Waktu Mahasiswa mengirim pengajuan dengan centang persetujuan, sebagai bukti persetujuan eksplisit (UU PDP, A-30). |
| `status` | TEXT (`StatusJanjiTemu`) | Ya | | Bawaan `MENUNGGU_KONFIRMASI` (FR-14). |
| `pengingatH1Terkirim` | BOOLEAN | Ya | | Bawaan `false`. Penanda agar pengingat H-1 tidak dibuat ganda. Kembali ke `false` saat dijadwalkan ulang (Bagian 5.6). |
| `pengingat30MenitTerkirim` | BOOLEAN | Ya | | Bawaan `false`. Penanda untuk pengingat 30 menit; aturannya sama dengan `pengingatH1Terkirim`. |
| `dibuatPada` | DATETIME | Ya | | Waktu pengajuan dikirim. |
| `diperbaruiPada` | DATETIME | Ya | | `@updatedAt`. |

Isian formulir disimpan sebagai salinan di `JanjiTemu`, tidak dirujuk dari `Pengguna`. Dengan begitu isi asesmen awal tiap pengajuan tetap utuh walaupun Mahasiswa mengubah nama atau program studi di pengajuan lain (A-27).

**Constraint unik:** `slotTerisiId`.
**Indeks:** `(mahasiswaId)` untuk dasbor Mahasiswa (FR-27); `(slotId)`; `(status)` untuk daftar pengajuan dan pencarian janji temu aktif yang perlu pengingat.

### 4.4 `Notifikasi` (notifikasi in-app)

| Atribut | Tipe | Wajib | Kunci | Keterangan dan validasi |
|---|---|---|---|---|
| `id` | TEXT (CUID) | Ya | PK | |
| `penerimaId` | TEXT | Ya | FK → `Pengguna.id` | Mahasiswa pemilik janji temu, atau Konselor pemilik slot (khusus pengingat). |
| `janjiTemuId` | TEXT | Ya | FK → `JanjiTemu.id` | Janji temu yang dibahas. |
| `jenis` | TEXT (`JenisNotifikasi`) | Ya | | |
| `statusBaru` | TEXT (`StatusJanjiTemu`) | Tidak | | Wajib terisi bila `jenis = PERUBAHAN_STATUS`; `NULL` untuk pengingat. |
| `judul` | TEXT | Ya | | Contoh: "Status berubah", "Pengingat H-1", "Pengingat 30 menit" (Gambar 3 dan 9). |
| `isi` | TEXT | Ya | | Kalimat lengkap yang tampil. Contoh: "Sesi Jumat 11 Des, 09.00 dengan Konselor K1". Teks ini sudah jadi saat notifikasi dibuat, sehingga tidak berubah ketika jadwal berubah kemudian. |
| `tanggalSesi` | TEXT | Ya | | Salinan tanggal sesi (`YYYY-MM-DD`) saat notifikasi dibuat: jadwal baru untuk Dijadwalkan ulang; jadwal yang bersangkutan untuk status lain (FR-26, A-46). |
| `jamMulaiSesi` | INTEGER | Ya | | Salinan jam mulai sesi (menit). |
| `tampilPada` | DATETIME | Ya | | Waktu notifikasi dibuat dan mulai tampil di dasbor. Untuk pengingat yang dibuat terlambat (A-13), nilainya adalah waktu pembuatan sebenarnya. |

**Indeks:** `(penerimaId, tampilPada)` untuk panel notifikasi yang diurutkan dari yang terbaru (A-47).
Tidak ada kolom status baca atau hapus (A-47).

### 4.5 `CaseNote` (case notes)

| Atribut | Tipe | Wajib | Kunci | Keterangan dan validasi |
|---|---|---|---|---|
| `id` | TEXT (CUID) | Ya | PK | |
| `janjiTemuId` | TEXT | Ya | FK → `JanjiTemu.id` | Janji temu sesi yang dicatat. Saat disimpan, statusnya harus aktif (A-55). |
| `konselorId` | TEXT | Ya | FK → `Pengguna.id` | Konselor penulis = Konselor yang menangani. Harus sama dengan `janjiTemu.slot.konselorId` saat disimpan. Diambil dari sesi login. |
| `mahasiswaId` | TEXT | Ya | FK → `Pengguna.id` | Klien. Harus sama dengan `janjiTemu.mahasiswaId`. Disimpan juga di tabel ini agar riwayat per klien bisa diambil langsung. |
| `tanggalSesi` | TEXT | Ya | | `YYYY-MM-DD`, salinan `janjiTemu.slot.tanggal` saat catatan disimpan (FR-33). Disalin supaya tanggal pada riwayat tidak berubah bila janji temu kemudian dijadwalkan ulang. |
| `isi` | TEXT | Ya | | Setelah dipangkas spasi: 1–5.000 karakter (A-56). Disimpan sebagai teks biasa (A-60). |
| `dibuatPada` | DATETIME | Ya | | `@default(now())`. |

Case notes tidak bisa diubah atau dihapus, sehingga tidak ada `diperbaruiPada` (A-56). Satu janji temu boleh punya lebih dari satu catatan (A-56).
**Indeks:** `(konselorId, mahasiswaId, tanggalSesi, dibuatPada)`. Riwayat diambil dengan `WHERE konselorId = ? AND mahasiswaId = ? ORDER BY tanggalSesi ASC, dibuatPada ASC` (FR-34, AC-34.1, A-58).

## 5. Aturan validasi relasi dan status

Semua perubahan yang menyentuh lebih dari satu baris dijalankan dalam **satu transaksi** Prisma (`$transaction`). Bila satu langkah gagal, tidak ada perubahan yang tersimpan.

### 5.1 Aturan peran pada relasi

| Relasi | Aturan | Penjagaan |
|---|---|---|
| `Slot.konselorId` | Hanya pengguna `KONSELOR`. | Aplikasi: `konselorId` diambil dari sesi login, dan aksi slot hanya bisa dijalankan peran Konselor. |
| `JanjiTemu.mahasiswaId` | Hanya pengguna `MAHASISWA`. | Aplikasi: diambil dari sesi; aksi pemesanan hanya untuk peran Mahasiswa. |
| `CaseNote.konselorId` / `mahasiswaId` | Harus cocok dengan pemilik slot dan pemilik janji temu yang dirujuk `janjiTemuId`. | Aplikasi: dicek di server sebelum menyimpan. |
| `Notifikasi.penerimaId` | Mahasiswa pemilik janji temu, atau Konselor pemilik slot janji temu (khusus pengingat). | Aplikasi: dibuat hanya oleh fungsi notifikasi, tidak dari isian pengguna. |
| `Pengguna.programStudi` / `kataSandiKhususHash` | Terisi sesuai peran (Bagian 4.1). | Skrip *seed* dan validasi Zod saat *seeding*. |

### 5.2 Slot: validasi dan bentrok

1. `jamMulai` dan `jamSelesai` dalam rentang 0–1439 dan `jamSelesai > jamMulai`. Bila gagal: "Jam selesai harus setelah jam mulai." (A-16).
2. Waktu mulai slot (`tanggal` + `jamMulai`, WIB) harus setelah jam sistem. Bila gagal: "Waktu slot sudah lewat." (A-17).
3. **Bentrok** (FR-05, AC-05.1): slot baru B ditolak bila ada slot S milik `konselorId` yang sama pada `tanggal` yang sama (status apa pun, termasuk `DITUTUP`, A-19) dengan
   `B.jamMulai < S.jamSelesai AND S.jamMulai < B.jamSelesai`.
   Slot yang hanya bersentuhan (13.00–14.00 dan 14.00–15.00) tidak bentrok (A-18). Pesan: "Slot bentrok dengan jadwal yang sudah ada."
   Pemeriksaan dan penyimpanan dijalankan dalam satu transaksi. Constraint unik `(konselorId, tanggal, jamMulai)` menahan kasus paling umum bila dua permintaan berjalan bersamaan.

### 5.3 Transisi status slot

| Dari | Ke | Pemicu | Syarat | FR |
|---|---|---|---|---|
| (baru) | `TERSEDIA` | Konselor menyimpan slot. | Lolos Bagian 5.2. | FR-04 |
| `TERSEDIA` | `DITUTUP` | Konselor memilih "Tutup Slot". | Status saat ini `TERSEDIA`. | FR-06 |
| `TERSEDIA` | `TERPESAN` | Pengajuan tersimpan, atau slot dipilih sebagai tujuan penjadwalan ulang. | Pembaruan bersyarat `WHERE status = 'TERSEDIA'`. | FR-15, FR-24 |
| `TERPESAN` | `TERSEDIA` | Pengajuan ditolak. | Janji temu yang menempati slot berubah ke `DITOLAK`. | FR-21 |
| `TERPESAN` | `DITUTUP` | Janji temu aktif dibatalkan, atau dipindahkan ke slot lain (slot lama). | Janji temu yang menempati slot berubah ke `DIBATALKAN` atau pindah slot. | FR-25 |

Transisi lain ditolak, termasuk `DITUTUP` → apa pun (A-20) dan "Tutup Slot" pada slot `TERPESAN` (FR-07).

**Konsistensi slot dan janji temu:** `Slot.status = TERPESAN` jika dan hanya jika ada tepat satu `JanjiTemu` dengan `slotTerisiId = Slot.id`. Setiap transisi pada Bagian 5.3 dan 5.4 mengubah kedua tabel dalam transaksi yang sama, sehingga aturan ini selalu terpenuhi.

### 5.4 Transisi status janji temu

| Dari | Ke | Pemicu (aktor) | Syarat tambahan | Perubahan lain dalam transaksi yang sama | FR |
|---|---|---|---|---|---|
| (baru) | `MENUNGGU_KONFIRMASI` | Mahasiswa memilih "Kirim Pengajuan". | Formulir lolos validasi; `persetujuanLayanan = true`; slot `TERSEDIA` dan belum lewat waktunya (A-25). | Slot `TERSEDIA` → `TERPESAN` (pembaruan bersyarat); `slotTerisiId = slotId`. Bila pembaruan slot mengenai 0 baris atau `slotTerisiId` melanggar unik → batal dengan pesan "Slot sudah terisi. Silakan pilih slot lain." | FR-14, FR-15, FR-16 |
| `MENUNGGU_KONFIRMASI` | `DITERIMA` | Konselor pemilik slot memilih "Terima". | Status saat ini `MENUNGGU_KONFIRMASI`. | Slot tetap `TERPESAN`; notifikasi `PERUBAHAN_STATUS` ke Mahasiswa. | FR-19, FR-26 |
| `MENUNGGU_KONFIRMASI` | `DITOLAK` | Konselor pemilik slot memilih "Tolak". | Status saat ini `MENUNGGU_KONFIRMASI`. | `slotTerisiId = NULL`; slot → `TERSEDIA`; notifikasi ke Mahasiswa. | FR-20, FR-21, FR-26 |
| `DITERIMA` / `DIJADWALKAN_ULANG` | `DIBATALKAN` | Konselor pemilik slot memilih "Batalkan". | Jam sistem ≤ pukul 23.59.59 WIB pada (`slot.tanggal` − 2 hari) (A-14). Bila tidak: "Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang." dan tidak ada perubahan. | `slotTerisiId = NULL`; slot → `DITUTUP`; notifikasi ke Mahasiswa. | FR-22, FR-23, FR-25, FR-26, NFR-05 |
| `DITERIMA` / `DIJADWALKAN_ULANG` | `DIJADWALKAN_ULANG` | Konselor pemilik slot memilih slot baru lalu "Simpan Jadwal Baru". | Sesi lama belum dimulai; slot baru milik Konselor yang sama, `TERSEDIA`, dan belum lewat waktunya (A-39). | Slot baru → `TERPESAN` (bersyarat); slot lama → `DITUTUP`; `slotSebelumnyaId = slotId` lama; `slotId = slotTerisiId = slot baru`; `pengingatH1Terkirim = pengingat30MenitTerkirim = false`; notifikasi ke Mahasiswa. | FR-24, FR-25, FR-26 |

Status `DITOLAK` dan `DIBATALKAN` adalah status akhir; tidak ada transisi keluar darinya. Setiap transisi memakai pembaruan bersyarat `WHERE id = ? AND status IN (...)`. Bila 0 baris berubah (misalnya pengajuan sudah diputuskan di tab lain), aksi ditolak dan halaman memuat ulang data terbaru.

### 5.5 Hak akses baca berbasis relasi

| Data | Boleh dibaca oleh | Penolakan | Kebutuhan |
|---|---|---|---|
| `Slot` milik Konselor (kalender) | Konselor pemilik (`konselorId`). | Hanya slot sendiri yang diambil. | FR-03, AC-03.1 |
| `Slot` berstatus `TERSEDIA` dan belum lewat | Semua Mahasiswa yang sudah masuk. Kolom yang ditampilkan: nama Konselor, tanggal, jam. | — | FR-08 |
| `JanjiTemu` (detail dan isi formulir) | Mahasiswa pemilik (`mahasiswaId`) dan Konselor pemilik `slot` saat ini. | "Anda tidak memiliki akses ke janji temu ini." / "Anda tidak memiliki akses ke pengajuan ini." | FR-18, NFR-02, AC-N02.2 |
| `Notifikasi` | Hanya `penerimaId`. | Hanya milik sendiri yang diambil. | FR-26 |
| `CaseNote` | Hanya `konselorId` penulis, dan hanya bila Konselor tersebut termasuk Konselor yang menangani klien (lihat di bawah), **setelah** verifikasi `kataSandiKhususHash`. | "Anda tidak memiliki akses ke case notes ini." (A-59) / "Kata sandi salah." | FR-31, FR-32, FR-34, NFR-01 |

**Konselor yang menangani** seorang klien M = Konselor K yang memiliki minimal satu `JanjiTemu` dengan `mahasiswaId = M`, `slot.konselorId = K`, dan `status IN (DITERIMA, DIJADWALKAN_ULANG, DIBATALKAN)` (glosarium: aktif atau pernah aktif; `DIBATALKAN` hanya bisa dicapai dari status aktif). Daftar klien di menu Case Notes memakai kueri yang sama (A-54).

Catatan: setelah penjadwalan ulang, `JanjiTemu.slotId` selalu menunjuk slot milik Konselor yang sama (A-39). Karena itu "Konselor pemilik slot" untuk satu janji temu tidak pernah berganti orang.

### 5.6 Pengingat dan pencegahan duplikat

Pengingat dibuat secara *lazy* setiap kali halaman dimuat (A-11). Jam sistem dibaca dari `SIMULATED_NOW` bila diisi (A-12).

1. Ambil janji temu dengan `status IN (DITERIMA, DIJADWALKAN_ULANG)` dan sesi yang belum dimulai. Janji temu berstatus lain dilewati (FR-30).
2. Hitung waktu pemicu dalam WIB:
   - H-1: pukul 00.00 pada (`slot.tanggal` − 1 hari).
   - 30 menit: (`slot.tanggal` + `slot.jamMulai`) − 30 menit. Bisa jatuh pada hari sebelumnya bila sesi mulai sebelum pukul 00.30.
3. Bila jam sistem ≥ waktu pemicu dan sesi belum dimulai (A-13), jalankan dalam satu transaksi:
   `UPDATE JanjiTemu SET pengingatH1Terkirim = true WHERE id = ? AND pengingatH1Terkirim = false AND status IN (...)`.
   Bila tepat 1 baris berubah, buat **dua** baris `Notifikasi` jenis `PENGINGAT_H1`: satu untuk Mahasiswa dan satu untuk Konselor pemilik slot. Bila 0 baris berubah, permintaan lain sudah membuatnya, jadi tidak dibuat ulang. Pengingat 30 menit memakai cara yang sama dengan `pengingat30MenitTerkirim`.
4. Penjadwalan ulang mengembalikan kedua penanda ke `false`. Pengingat lalu dihitung ulang dari slot baru, dan slot lama tidak menghasilkan pengingat (AC-28.2).

Contoh AC-N04.1: tiga janji temu aktif pada 10 Des 09.00, 10.00, dan 13.00 menghasilkan 3 × 2 jenis pengingat × 2 penerima = **12 baris** `Notifikasi`, yaitu 6 pengingat yang tampil di dasbor Mahasiswa dan 6 di dasbor Konselor.

### 5.7 Case notes

1. Konselor membuka case notes klien M. Server memeriksa bahwa Konselor termasuk Konselor yang menangani M (Bagian 5.5). Bila bukan, akses ditolak tanpa meminta kata sandi.
2. Kata sandi khusus dibandingkan dengan `Pengguna.kataSandiKhususHash` (bcryptjs). Bila salah: "Kata sandi salah." (FR-32). Bila benar, server memberi token verifikasi berumur 15 menit yang terikat pada pasangan (Konselor, klien) (A-53).
3. Saat menyimpan, server memeriksa ulang token, lalu memastikan `janjiTemuId` dimiliki M, slotnya milik Konselor ini, dan statusnya `DITERIMA` atau `DIJADWALKAN_ULANG` (A-55). Setelah itu `tanggalSesi` disalin dari `slot.tanggal` dan baris `CaseNote` disimpan (FR-33).

## 6. Pemetaan ke kebutuhan

| Kebutuhan | Entitas / atribut utama |
|---|---|
| FR-01, FR-02 | `Pengguna.namaPengguna`, `kataSandiHash`, `peran` |
| FR-03 s.d. FR-07 | `Slot`, `StatusSlot`, aturan 5.2–5.3 |
| FR-08, FR-09 | `Slot.status = TERSEDIA`, relasi `Slot.konselorId` → `Pengguna.namaLengkap` |
| FR-10, FR-11 | `JanjiTemu.nama`, `programStudi`, `ringkasanMasalah`, `riwayatKonseling`, `tingkatUrgensi` |
| FR-12, FR-13 | `JanjiTemu.persetujuanLayanan`, `persetujuanPada` |
| FR-14 s.d. FR-16 | `JanjiTemu.status`, `slotTerisiId` (UK), transisi 5.4 |
| FR-17, FR-18 | `JanjiTemu.tingkatUrgensi`, `status`, relasi `slot.konselorId` |
| FR-19 s.d. FR-21 | Transisi 5.3–5.4 |
| FR-22 s.d. FR-25, NFR-05 | Transisi 5.4, `slotSebelumnyaId` |
| FR-26, FR-27 | `Notifikasi` jenis `PERUBAHAN_STATUS`, `JanjiTemu.mahasiswaId` |
| FR-28 s.d. FR-30, NFR-04 | `Notifikasi` jenis pengingat, `pengingatH1Terkirim`, `pengingat30MenitTerkirim`, aturan 5.6 |
| FR-31 s.d. FR-34, NFR-01 | `CaseNote`, `Pengguna.kataSandiKhususHash`, aturan 5.5 dan 5.7 |
| NFR-02 | Aturan 5.5; ID CUID |
| NFR-03 | Semua data hanya di `dev.db` lokal; tidak ada tabel atau kolom untuk integrasi luar. |

## 7. Data awal (seed)

| Tabel | Isi |
|---|---|
| `Pengguna` | `m1` Mahasiswa M1 (Informatika), `m2` Mahasiswa M2 (Teknik Sipil), `m3` Mahasiswa M3 (Psikologi), `k1` Konselor K1, `k2` Konselor K2. Semua memakai kata sandi uji yang sama; Konselor juga memakai kata sandi itu untuk `kataSandiKhususHash` (A-1, A-52). |
| `Slot` | Slot K1 dan K2 pada 3, 10, 11, 14, dan 15 Desember 2026 sesuai wireframe dan AC (Subbab 3.2). |
| `JanjiTemu` | Contoh pengajuan P1 (M1, Reguler), P2 (M2, Mendesak), dan P3 (M3, Reguler) pada slot K1; janji temu M1 Diterima pada 3 dan 10 Desember 2026. |
| `CaseNote` | Catatan K1 untuk M1 pada sesi 3 Desember 2026. |
| `Notifikasi` | Kosong; dibuat oleh sistem saat pengujian. |

Data *seed* mengikuti aturan konsistensi pada Bagian 5.3 (setiap slot `TERPESAN` punya tepat satu janji temu yang menempatinya).
