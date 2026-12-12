**SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK**

*(Software Requirements Specification / SRS)*

**Sistem Layanan Konseling Kampus**

Topik 5: Layanan Konseling Kampus

**Versi 1.0**

**Disusun oleh:**

Muhammad Hafidz Al Ahad — 105225007

Malik Afif Buwono — 105225005

Rasya Raihanabil — 105225019

Mata Kuliah Rekayasa Perangkat Lunak (RPL 52338)

2 Desember 2026

**Daftar Isi**

- **Sebelum mulai** 3
- **Bab 1 Pendahuluan** 4
  - 1.1 Tujuan dokumen 4
  - 1.2 Lingkup sistem 4
  - 1.3 Glosarium 5
  - 1.4 Referensi 8
- **Bab 2 Deskripsi umum** 8
  - 2.1 Latar belakang masalah 8
  - 2.2 Pemangku kepentingan dan karakteristik pengguna 10
  - 2.3 Batasan 10
  - 2.4 Asumsi dan ketergantungan 11
- **Bab 3 Kebutuhan fungsional** 11
  - 3.1 Daftar kebutuhan fungsional 11
  - 3.2 Acceptance criteria 19
  - 3.3 Diagram use case 26
  - 3.4 Skenario use case 26
- **Bab 4 Kebutuhan non-fungsional** 39
- **Bab 5 Antarmuka eksternal** 43
  - 5.1 Antarmuka pengguna (wireframe) 43
  - 5.2 Sistem lain yang terhubung 48
- **Bab 6 Lampiran** 48
  - 6.1 Ringkasan elisitasi 48
  - 6.2 Matriks ketertelusuran 52
  - 6.3 Riwayat revisi 53
  - 6.4 Pernyataan penggunaan AI 53
- **Daftar periksa sebelum mengumpulkan** 54

# Spesifikasi Kebutuhan Perangkat Lunak — Sistem Layanan Konseling Kampus

## Sebelum mulai

**Dasar templat:** struktur templat ini disederhanakan dari ISO/IEC/IEEE 29148:2018, standar yang menggantikan IEEE 830-1998, dan ditambah konvensi kelas RPL 52338.

**Satu prinsip:** SRS menyatakan **apa** yang harus dilakukan sistem, bukan **bagaimana** membangunnya. Tulis seolah pembacanya tidak pernah ikut rapat kelompokmu, karena di M4 AI hanya tahu apa yang tertulis di sini.

**Kode penomoran yang dipakai di seluruh dokumen:**

| Kode | Artinya | Contoh |
|---|---|---|
| UR-nn | Kebutuhan pengguna dari hasil elisitasi M2 | UR-01 |
| FR-nn | Kebutuhan fungsional (apa yang dilakukan sistem) | FR-03 |
| NFR-nn | Kebutuhan non-fungsional (seberapa baik sistem bekerja) | NFR-02 |
| AC-nn.m | Acceptance criteria ke-m dari FR-nn | AC-03.1 |
| AC-Nnn.m | Acceptance criteria ke-m dari NFR-nn | AC-N02.1 |
| UC-nn | Use case | UC-02 |

Nomor tidak diubah walaupun urutan berubah, dan nomor yang dihapus tidak dipakai ulang.

**Identitas dokumen**

|  |  |
|---|---|
| Nama sistem | Sistem Layanan Konseling Kampus |
| Kelompok | Kelompok Topik 5 – Layanan Konseling Kampus |
| Anggota dan peran | Muhammad Hafidz Al Ahad (105225007) – Requirements lead<br>Malik Afif Buwono (105225005) – Analis dan penulis SRS<br>Rasya Raihanabil (105225019) – Validator dan AI engineer |
| Versi | 1.0 |
| Tanggal | 2 Desember 2026 |

## Bab 1 Pendahuluan

### 1.1 Tujuan dokumen

Dokumen ini menjelaskan kebutuhan perangkat lunak Sistem Layanan Konseling Kampus versi 1.0, yaitu sistem berbasis web untuk pemesanan janji temu konseling antara mahasiswa dan konselor kampus. Cakupannya meliputi pengelolaan jadwal ketersediaan konselor, pemesanan janji temu beserta formulir pendaftaran dan persetujuan layanan, penyaringan pengajuan, pembatalan dan penjadwalan ulang, pengingat jadwal, serta pencatatan case notes. Seluruh kebutuhan diturunkan dari Laporan Hasil Elisitasi Kebutuhan Sistem (M2) Topik 5 dan tidak memuat kebutuhan di luar laporan tersebut. Dokumen ini ditujukan untuk tiga pembaca: (1) dosen pengampu RPL 52338, sebagai bahan validasi dan penilaian; (2) tim pengembang, sebagai acuan membangun dan menguji sistem; dan (3) AI coding assistant pada tahap M4, yang hanya mengetahui sistem dari isi dokumen ini. Karena itu setiap kebutuhan diberi nomor, diberi acceptance criteria, dan ditelusuri ke kebutuhan pengguna pada matriks ketertelusuran (Subbab 6.2).

### 1.2 Lingkup sistem

Lingkup versi 1.0 diambil dari lingkup awal sistem (Laporan M2 Bab 2), batasan studi kelayakan (Laporan M2 Bab 1), dan keputusan lingkup tim yang dicatat di akhir subbab ini.

- **Termasuk:**

  - Masuk ke sistem dengan akun kampus dan kata sandi, dengan dasbor sesuai peran (Mahasiswa atau Konselor).

  - Pengelolaan slot ketersediaan oleh Konselor melalui tampilan kalender: menambah slot, menutup slot, dan pencegahan jadwal bentrok.

  - Pemesanan janji temu oleh Mahasiswa pada slot Tersedia melalui satu formulir pendaftaran yang sekaligus menjadi asesmen awal.

  - Persetujuan layanan (client consent) yang wajib dicentang sebelum pengajuan janji temu terkirim.

  - Penyaringan pengajuan oleh Konselor (Terima/Tolak) dengan tingkat urgensi Reguler/Mendesak sebagai dasar prioritas.

  - Pembatalan janji temu paling lambat H-2 dan penjadwalan ulang oleh Konselor, beserta notifikasi perubahan status kepada Mahasiswa.

  - Pengingat jadwal berupa notifikasi in-app pada H-1 dan 30 menit sebelum sesi untuk Mahasiswa dan Konselor.

  - Penulisan dan penyimpanan case notes yang hanya bisa dibuka Konselor yang menangani dengan kata sandi khusus.

- **Tidak termasuk:**

  - Pengumpulan data orang tua klien, sesuai prinsip minimalisasi data pada kode etik psikologi.

  - Opsi sesi daring dan video call, termasuk pilihan sesi daring atau luring pada formulir. Sesi konseling dilakukan tatap muka di luar sistem.

  - Fitur chat, termasuk ruang chat atau pesan darurat di antara sesi.

  - Notifikasi di luar aplikasi: WhatsApp (termasuk WhatsApp bot), SMS, email, dan push notification ponsel.

  - Tes asesmen mandiri yang terpisah dari formulir pendaftaran, serta mood tracker harian.

  - Pembatalan atau penjadwalan ulang janji temu oleh Mahasiswa.

  - Pendaftaran akun pengguna dan peran Admin; akun disediakan kampus (Subbab 2.4).

  - Pembayaran; layanan konseling tidak berbayar.

**Keputusan lingkup versi 1.0.** Keputusan berikut ditetapkan tim untuk menyelesaikan hal yang belum tegas di Laporan M2, dan dirujuk dari bagian lain sebagai “keputusan lingkup n”:

1.  Formulir pendaftaran dan asesmen awal digabung menjadi satu formulir yang diisi Mahasiswa saat memesan janji temu. Tidak ada tes asesmen mandiri terpisah.

2.  Pengumpulan data orang tua dan opsi sesi daring/video call dimasukkan ke daftar “Tidak termasuk”, sesuai prinsip minimalisasi data pada kode etik psikologi (Laporan M2 Bab 5 poin 2) dan batasan MVP (Laporan M2 Bab 1 poin 5).

3.  Aturan pembatalan maksimal H-2 dan penjadwalan ulang (reschedule) berlaku untuk peran Konselor. Mahasiswa melihat hasilnya sebagai perubahan status dan notifikasi di dasbor.

4.  Tingkat urgensi masalah (Reguler/Mendesak) dipilih Mahasiswa saat mengisi formulir pendaftaran dan dipakai Konselor sebagai dasar prioritas penyaringan (Terima/Tolak).

5.  Konselor Mahasiswa dan Konselor Ahli memiliki hak akses sistem yang sama di bawah satu peran, yaitu Konselor. Ketersediaan akun kampus dicatat sebagai asumsi pada Subbab 2.4.

6.  Notifikasi pengingat hanya berupa notifikasi dalam aplikasi (in-app) pada dasbor.

### 1.3 Glosarium

Istilah berikut dipakai dengan arti yang sama di seluruh dokumen. Huruf kapital pada nama peran (Mahasiswa, Konselor) dan nama status (Tersedia, Terpesan, Ditutup, Menunggu konfirmasi, Diterima, Ditolak, Dibatalkan, Dijadwalkan ulang) menandakan istilah glosarium.

| Istilah | Arti dalam dokumen ini |
|---|---|
| **Akun kampus** | Akun berisi nama pengguna dan kata sandi yang disediakan kampus untuk setiap Mahasiswa dan Konselor sebelum sistem dipakai (asumsi pada Subbab 2.4). Sistem tidak menyediakan pendaftaran akun. |
| **Asesmen awal** | Bagian dari formulir pendaftaran yang memberi Konselor gambaran awal sebelum sesi tatap muka: ringkasan masalah atau alasan konseling, riwayat konseling sebelumnya, dan tingkat urgensi. Asesmen awal bukan tes terpisah (keputusan lingkup 1). |
| **Batas H-2** | Batas waktu pembatalan oleh Konselor, yaitu pukul 23.59 pada tanggal H-2. Contoh: untuk sesi Kamis, 10 Desember 2026, batas H-2 adalah Selasa, 8 Desember 2026 pukul 23.59. |
| **Bentrok** | Keadaan ketika dua slot milik Konselor yang sama memiliki rentang waktu yang tumpang tindih pada tanggal yang sama (contoh: 13.00–14.00 dan 13.30–14.30), atau ketika satu slot dipesan lebih dari satu Mahasiswa. |
| **Case notes** | Catatan perkembangan klien untuk satu sesi, ditulis dan disimpan oleh Konselor yang menangani. |
| **Dasbor** | Halaman utama setelah pengguna masuk. Menampilkan janji temu dan notifikasi in-app sesuai peran pengguna. |
| **Formulir pendaftaran** | Satu formulir yang diisi Mahasiswa saat memesan janji temu, berisi lima isian: nama, program studi, ringkasan masalah atau alasan konseling, riwayat konseling sebelumnya, dan tingkat urgensi. Formulir ini sekaligus berfungsi sebagai asesmen awal. |
| **H-n** | Tanggal n hari kalender sebelum tanggal sesi. Contoh untuk sesi Kamis, 10 Desember 2026: H-2 = Selasa, 8 Desember 2026; H-1 = Rabu, 9 Desember 2026. |
| **Janji temu** | Pemesanan satu slot oleh satu Mahasiswa beserta formulir pendaftarannya. Statusnya: Menunggu konfirmasi, Diterima, Ditolak, Dibatalkan, atau Dijadwalkan ulang. |
| **Janji temu aktif** | Janji temu berstatus Diterima atau Dijadwalkan ulang. |
| **Kalender** | Tampilan slot dan janji temu milik seorang Konselor yang dikelompokkan per tanggal. |
| **Kata sandi khusus** | Kata sandi pribadi akun Konselor yang wajib dimasukkan ulang setiap kali Konselor membuka case notes, walaupun Konselor sudah masuk ke sistem. |
| **Klien** | Mahasiswa yang memiliki pengajuan atau janji temu dengan seorang Konselor. |
| **Konselor** | Peran pengguna yang memberi layanan konseling. Mencakup Konselor Mahasiswa (mahasiswa Program Studi Psikologi) dan Konselor Ahli (lulusan Psikologi) dengan hak akses yang sama (keputusan lingkup 5). |
| **Konselor yang menangani** | Konselor pemilik slot pada janji temu klien yang berstatus aktif atau pernah berstatus aktif. |
| **Mahasiswa** | Peran pengguna yang memesan janji temu konseling. Disebut klien setelah memiliki pengajuan atau janji temu. |
| **Minimalisasi data** | Prinsip kode etik psikologi untuk mengambil data klien seperlunya. Pada versi 1.0 sistem tidak mengumpulkan data orang tua klien (keputusan lingkup 2). |
| **MVP** | Minimum viable product: versi pertama sistem (versi 1.0) dengan fitur minimum sesuai lingkup Subbab 1.2. |
| **Notifikasi in-app** | Pesan yang ditampilkan pada dasbor di dalam sistem. Tidak dikirim melalui WhatsApp, SMS, email, atau push notification ponsel (keputusan lingkup 6). |
| **Pembatalan** | Tindakan Konselor mengakhiri janji temu aktif sebelum batas H-2 terlewati sehingga statusnya menjadi Dibatalkan. Hanya peran Konselor yang melakukan pembatalan (keputusan lingkup 3). |
| **Pengajuan janji temu** | Janji temu berstatus Menunggu konfirmasi yang belum diputuskan Konselor. |
| **Pengguna baru** | Mahasiswa atau Konselor yang belum pernah memakai sistem. |
| **Pengingat** | Notifikasi in-app untuk janji temu aktif yang tampil dua kali: pukul 00.00 pada H-1 dan 30 menit sebelum jam mulai sesi. |
| **Penjadwalan ulang (reschedule)** | Tindakan Konselor memindahkan janji temu aktif ke slot Tersedia lain miliknya, misalnya karena urusan institusi mendadak. Hanya peran Konselor yang melakukannya (keputusan lingkup 3). |
| **Penyaringan** | Keputusan Konselor untuk menerima (Terima) atau menolak (Tolak) pengajuan janji temu, dengan tingkat urgensi sebagai dasar prioritas. |
| **Persetujuan layanan (client consent)** | Pernyataan yang wajib dicentang Mahasiswa sebelum pengajuan terkirim: data hanya dipakai untuk layanan konseling kampus, hanya diakses Konselor yang menangani, dan tidak dibagikan kepada pihak ketiga. |
| **Pihak ketiga** | Orang, organisasi, atau layanan di luar sistem ini. |
| **Riwayat case notes** | Kumpulan case notes seorang klien yang ditulis oleh satu Konselor yang menangani, diurutkan menurut tanggal sesi. |
| **Slot ketersediaan (slot)** | Rentang waktu (tanggal, jam mulai, jam selesai) yang dibuka seorang Konselor untuk satu sesi konseling. Statusnya: Tersedia (bisa dipesan), Terpesan (memiliki janji temu Menunggu konfirmasi atau aktif), atau Ditutup (tidak ditampilkan kepada Mahasiswa). |
| **Tingkat urgensi** | Pilihan Mahasiswa pada formulir pendaftaran: Reguler (konsultasi biasa) atau Mendesak (masalah yang menurut Mahasiswa butuh penanganan segera). Dipakai Konselor sebagai dasar prioritas penyaringan (keputusan lingkup 4). |
| **UU PDP** | Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. |
| **Waktu (aktor)** | Pemicu berbasis jam sistem yang memulai pengingat pada H-1 dan 30 menit sebelum jam mulai sesi. |

### 1.4 Referensi

- Al Ahad, M. H., Buwono, M. A., & Raihanabil, R. (2026). Laporan Hasil Elisitasi Kebutuhan Sistem (M2), Topik 5: Layanan Konseling Kampus. Tugas mata kuliah Rekayasa Perangkat Lunak (RPL 52338).

- Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.

- Prinsip kode etik konseling dan psikologi tentang pengambilan data seperlunya dan kerahasiaan klien, sebagaimana disampaikan narasumber (Laporan M2 Bab 5 poin 2 dan Lampiran 6).

- Zhao, P., Yoo, I., Lavoie, J., Lavoie, B. J., & Simoes, E. (2017). Web-Based Medical Appointment Systems: A Systematic Review. Journal of Medical Internet Research, 19(4), e134. doi:10.2196/jmir.6747.

- ISO/IEC/IEEE 29148:2018, Requirements engineering

## Bab 2 Deskripsi umum

### 2.1 Latar belakang masalah

Layanan konseling kampus saat ini berjalan secara manual. Mahasiswa mendaftar melalui Google Form, lalu jadwal disepakati lewat WhatsApp. Cara ini gratis, tetapi menurut analisis solusi sejenis pada M2 (Laporan M2 Bab 1 poin 6) cara ini rawan jadwal bentrok, membutuhkan rekap manual, dan pesan koordinasi rentan tertumpuk. Mahasiswa juga tidak punya cara melihat kapan konselor tersedia tanpa bertanya satu per satu. Aplikasi komersial seperti Halodoc berbayar, terlalu rumit, dan cakupannya umum, bukan untuk layanan internal kampus.

Dari sisi konselor, jadwal konseling harus disisipkan di antara kegiatan lain. Narasumber Konselor Mahasiswa membuka jadwal konseling hanya ketika jadwal kuliahnya kosong dan memprioritaskan hari Minggu. Narasumber Konselor Ahli mencatat jadwal di buku agenda harian; bila ada kegiatan institusi yang mendadak, ia harus memberi tahu mahasiswa yang bersangkutan satu per satu agar jadwal digeser. Ia meminta tampilan kalender sederhana agar bisa mengatur jam layanan tanpa takut bentrok, dan mahasiswa tinggal memilih jam yang masih kosong. Ketiga narasumber yang menjawab pertanyaan tentang data klien (3 dari 3) menyebut identitas umum dan gambaran masalah sebagai informasi yang wajib diketahui sebelum sesi, dengan prinsip data seperlunya.

Masalah ketiga adalah ketidakhadiran klien karena lupa jadwal. Kedua narasumber yang menjawab pertanyaan tentang pengingat (2 dari 2) menyatakan sangat membutuhkannya: Narasumber 1 menilai pengingat H-1 sudah cukup, sedangkan Narasumber 3 meminta pengingat H-1 dan 30 menit sebelum sesi karena klien sering lupa bila tidak diingatkan. Studi literatur Zhao dkk. (2017) yang dikaji pada M2 menunjukkan bahwa pemesanan janji temu mandiri (self-service booking) menurunkan angka ketidakhadiran (no-show) dan menegaskan pentingnya pengingat jadwal. Kedua narasumber konselor (Narasumber 1 dan 3) juga membutuhkan case notes untuk memantau perkembangan klien dari sesi ke sesi, dengan kata sandi agar kerahasiaannya terjaga.

Kebutuhan pengguna (UR) berikut diambil dari kesimpulan Laporan M2 Bab 6 (KF = kebutuhan fungsional pengguna, KNF = kebutuhan non-fungsional pengguna) dan menjadi sumber seluruh FR dan NFR:

| ID | Kebutuhan pengguna | Sumber di Laporan M2 |
|---|---|---|
| **UR-01** | Konselor mengatur jadwal ketersediaan praktiknya sendiri melalui antarmuka kalender yang sederhana dan praktis, tanpa jadwal bentrok. | Bab 6 KF 1; Bab 5 poin 1 |
| **UR-02** | Mahasiswa (klien) mengisi formulir pendaftaran konseling (asesmen awal) yang mencakup identitas dasar, riwayat singkat, dan alasan konseling. | Bab 6 KF 2; Bab 5 poin 2 |
| **UR-03** | Klien membaca dan menyetujui lembar persetujuan layanan (client consent) sebelum menyelesaikan proses pemesanan. | Bab 6 KF 3; Bab 1 poin 3 |
| **UR-04** | Konselor melihat daftar klien yang mendaftar dan menyetujui (Terima) atau menolak (Tolak) janji temu berdasarkan skala prioritas masalah klien. | Bab 6 KF 4; Bab 5 poin 3 |
| **UR-05** | Konselor dan klien menerima pengingat jadwal pada H-1 dan 30 menit sebelum sesi agar tidak ada sesi yang terlewat. | Bab 6 KF 5; Bab 5 poin 4 |
| **UR-06** | Konselor membatalkan jadwal konseling (maksimal H-2) atau menjadwalkan ulang, dan statusnya langsung diketahui klien di aplikasi. | Bab 6 KF 6; Bab 5 poin 4 |
| **UR-07** | Konselor memiliki ruang digital untuk menulis dan menyimpan catatan perkembangan klien (case notes). | Bab 6 KF 7; Bab 5 poin 5 |
| **UR-08** | Data identitas dan catatan sesi dilindungi kata sandi khusus, hanya bisa diakses konselor yang bersangkutan, dan kerahasiaannya terjaga 100% sesuai kode etik psikologi. | Bab 6 KNF 1; Bab 1 poin 3 |
| **UR-09** | Aplikasi memiliki alur yang jelas dan bisa langsung dimengerti Konselor dan Mahasiswa tanpa membaca buku panduan. | Bab 6 KNF 2; Bab 1 poin 4 |

### 2.2 Pemangku kepentingan dan karakteristik pengguna

| Pemangku kepentingan | Kepentingan utama | Karakteristik (kemampuan, perangkat, waktu pakai) | Jenis aktor |
|---|---|---|---|
| Konselor Mahasiswa (mahasiswa Program Studi Psikologi) | Membuka slot waktu kosong secara fleksibel di sela jadwal kuliah, menyaring pendaftar (Terima/Tolak), dan mencatat progres klien. | Terbiasa memakai aplikasi web; waktu terbatas karena jadwal kuliah; membuka jadwal saat kuliah kosong, terutama hari Minggu. | Manusia (peran Konselor) |
| Konselor Ahli (lulusan Psikologi) | Kalender praktis tanpa bentrok, pengingat jadwal yang tepat waktu, dan kerahasiaan case notes klien. | Praktisi berpengalaman; terbiasa memakai aplikasi web; jadwal berbagi dengan tugas institusi; mendahulukan kasus mendesak. | Manusia (peran Konselor) |
| Mahasiswa (klien) | Memesan jadwal konseling tanpa bertanya manual, mengetahui kapan konselor tersedia, dan jaminan privasi data. | Terbiasa memakai aplikasi web; sering lupa jadwal bila tidak diingatkan. | Manusia (peran Mahasiswa) |
| Waktu (jam sistem) | Memicu pengingat jadwal untuk janji temu aktif. | Bekerja berdasarkan tanggal dan jam mulai sesi: pukul 00.00 pada H-1 dan 30 menit sebelum sesi. | Waktu |

### 2.3 Batasan

Hal yang membatasi pilihan tim dan tidak bisa ditawar:

- Sistem berbasis web dan dioperasikan melalui peramban web (Laporan M2 Bab 1 poin 1 dan 4).

- Pengelolaan data pribadi wajib mengikuti UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi: persetujuan klien yang eksplisit diminta di awal pendaftaran, dan data dilarang dibagikan kepada pihak ketiga (Laporan M2 Bab 1 poin 3).

- Data klien diambil seperlunya sesuai kode etik psikologi (Laporan M2 Bab 5 poin 2).

- Notifikasi hanya in-app pada dasbor, tanpa integrasi WhatsApp bot; tidak ada fitur chat dan video call (Laporan M2 Bab 1 poin 5).

- Versi pertama (MVP) harus selesai sebelum pekan ke-15 perkuliahan (Laporan M2 Bab 1 poin 5).

### 2.4 Asumsi dan ketergantungan

Hal yang dianggap benar tetapi belum pasti, dan sistem lain yang dibutuhkan:

- Setiap Mahasiswa dan Konselor sudah memiliki akun kampus (nama pengguna dan kata sandi) yang disediakan kampus sebelum sistem dipakai. Karena itu sistem tidak menyediakan pendaftaran akun maupun peran Admin.

- Mahasiswa dan Konselor terbiasa memakai aplikasi web serta memiliki perangkat dengan peramban web dan koneksi internet (Laporan M2 Bab 1 poin 4).

- Pengguna membuka dasbor untuk membaca notifikasi, karena notifikasi tidak dikirim ke luar aplikasi.

- Jam sistem sesuai dengan zona waktu kampus, karena pengingat dan batas H-2 dihitung dari tanggal dan jam sesi.

- Sistem ditempatkan pada subdomain resmi kampus (Laporan M2 Bab 1 poin 2).

- Sesi konseling dilaksanakan tatap muka di luar sistem; sistem hanya mengatur jadwal dan catatannya (Laporan M2 Lampiran 6 jawaban 7).

## Bab 3 Kebutuhan fungsional

### 3.1 Daftar kebutuhan fungsional

Satu baris untuk satu kebutuhan. Setiap pernyataan memakai kata **“harus”**, menyebut satu hal saja, dan mengikuti salah satu pola kalimat di bawah tabel.

| ID | Pernyataan | Prioritas | Sumber | Alasan | Use case | AC |
|---|---|---|---|---|---|---|
| **FR-01** | Ketika pengguna memasukkan akun kampus dan kata sandi yang cocok, sistem harus menampilkan dasbor sesuai peran akun tersebut (Mahasiswa atau Konselor). | Must | UR-08 | Data klien hanya boleh dibuka pemilik akun yang berkata sandi. | UC-01 | AC-01.1, AC-01.2 |
| **FR-02** | Jika kata sandi yang dimasukkan tidak cocok dengan akun kampus, maka sistem harus menolak masuk dan menampilkan pesan “Akun atau kata sandi salah.” | Must | UR-08 | Narasumber 1 meminta kata sandi saat masuk ke web. | UC-01 | AC-02.1 |
| **FR-03** | Sistem harus menampilkan kalender milik Konselor yang memuat seluruh slot dan janji temu Konselor tersebut per tanggal. | Must | UR-01 | Konselor ingin melihat jadwal harian tanpa takut bentrok. | UC-02 | AC-03.1 |
| **FR-04** | Ketika Konselor menyimpan slot baru berisi tanggal, jam mulai, dan jam selesai, sistem harus menambahkan slot tersebut ke kalender dengan status Tersedia. | Must | UR-01 | Konselor membuka jam layanan di sela kuliah atau tugas institusi. | UC-02 | AC-04.1 |
| **FR-05** | Jika slot baru tumpang tindih dengan slot lain milik Konselor yang sama, maka sistem harus menolak penyimpanan dan menampilkan pesan “Slot bentrok dengan jadwal yang sudah ada.” | Must | UR-01 | Jadwal manual rawan bentrok. | UC-02 | AC-05.1 |
| **FR-06** | Ketika Konselor menutup slot berstatus Tersedia, sistem harus mengubah status slot tersebut menjadi Ditutup. | Must | UR-01 | Konselor perlu menutup slot secara dinamis. | UC-02 | AC-06.1 |
| **FR-07** | Selama slot berstatus Terpesan, sistem harus menampilkan pilihan “Batalkan” dan “Jadwalkan Ulang” sebagai pengganti pilihan “Tutup Slot” pada slot tersebut. | Should | UR-01, UR-06 | Slot yang sudah dipesan hanya diubah lewat aturan pembatalan H-2 atau penjadwalan ulang. | UC-02 | AC-07.1 |
| **FR-08** | Sistem harus menampilkan kepada Mahasiswa hanya slot berstatus Tersedia, beserta nama Konselor, tanggal, jam mulai, dan jam selesai. | Must | UR-01 | Mahasiswa tinggal memilih jam yang masih kosong tanpa bertanya manual. | UC-03 | AC-08.1 |
| **FR-09** | Ketika Mahasiswa memilih satu slot Tersedia, sistem harus menampilkan formulir pendaftaran untuk slot tersebut. | Must | UR-02 | Formulir pendaftaran diisi saat pemesanan (keputusan lingkup 1). | UC-03, UC-04 | AC-09.1 |
| **FR-10** | Sistem harus menampilkan formulir pendaftaran dengan tepat lima isian: nama, program studi, ringkasan masalah atau alasan konseling, riwayat konseling sebelumnya, dan tingkat urgensi (Reguler/Mendesak). | Must | UR-02 | Data seperlunya sesuai kode etik; formulir sekaligus menjadi asesmen awal. | UC-04 | AC-10.1 |
| **FR-11** | Jika Mahasiswa mengirim formulir dengan isian nama, program studi, ringkasan masalah, atau tingkat urgensi yang kosong, maka sistem harus menolak pengiriman dan menandai setiap isian kosong dengan pesan “Wajib diisi”. | Must | UR-02 | Konselor wajib mengetahui identitas dan gambaran masalah sebelum sesi; riwayat konseling hanya diisi bila ada. | UC-04 | AC-11.1, AC-11.2 |
| **FR-12** | Sistem harus menampilkan lembar persetujuan layanan yang menyatakan bahwa data hanya dipakai untuk layanan konseling kampus, hanya diakses Konselor yang menangani, dan tidak dibagikan kepada pihak ketiga, beserta kotak centang persetujuan. | Must | UR-03 | Studi kelayakan hukum mewajibkan persetujuan klien yang eksplisit (UU PDP). | UC-05 | AC-12.1 |
| **FR-13** | Selama kotak centang persetujuan layanan belum dicentang, sistem harus menonaktifkan tombol “Kirim Pengajuan”. | Must | UR-03 | Pemesanan tidak boleh selesai tanpa persetujuan klien. | UC-05 | AC-13.1, AC-13.2 |
| **FR-14** | Ketika Mahasiswa mengirim formulir pendaftaran yang lengkap dengan persetujuan layanan tercentang, sistem harus menyimpan pengajuan janji temu dengan status Menunggu konfirmasi. | Must | UR-02, UR-03 | Pengajuan menunggu penyaringan Konselor. | UC-03 | AC-14.1 |
| **FR-15** | Ketika pengajuan janji temu tersimpan, sistem harus mengubah status slot terkait menjadi Terpesan. | Must | UR-01 | Satu slot tidak boleh dipesan dua Mahasiswa. | UC-03 | AC-15.1 |
| **FR-16** | Jika Mahasiswa mengirim pengajuan untuk slot yang sudah berstatus Terpesan, maka sistem harus menolak pengajuan tersebut dan menampilkan pesan “Slot sudah terisi. Silakan pilih slot lain.” | Must | UR-01 | Mencegah jadwal bentrok saat dua Mahasiswa memesan slot yang sama. | UC-03 | AC-16.1 |
| **FR-17** | Sistem harus menampilkan kepada Konselor daftar pengajuan berstatus Menunggu konfirmasi pada slot miliknya, dengan pengajuan Mendesak diurutkan di atas pengajuan Reguler. | Must | UR-04 | Konselor ahli mendahulukan kasus yang sangat mendesak. | UC-06 | AC-17.1 |
| **FR-18** | Ketika Konselor membuka satu pengajuan, sistem harus menampilkan seluruh isian formulir pendaftaran pengajuan tersebut. | Must | UR-04, UR-02 | Konselor menyaring pendaftar berdasarkan identitas dan gambaran masalah. | UC-06 | AC-18.1 |
| **FR-19** | Ketika Konselor memilih “Terima” pada sebuah pengajuan, sistem harus mengubah status janji temu tersebut menjadi Diterima. | Must | UR-04 | Konselor berhak menyetujui janji temu. | UC-06 | AC-19.1 |
| **FR-20** | Ketika Konselor memilih “Tolak” pada sebuah pengajuan, sistem harus mengubah status janji temu tersebut menjadi Ditolak. | Must | UR-04 | Klien yang tidak memenuhi syarat tidak masuk jadwal konsul (Narasumber 1). | UC-06 | AC-20.1 |
| **FR-21** | Ketika status janji temu berubah menjadi Ditolak, sistem harus mengubah status slot terkait kembali menjadi Tersedia. | Should | UR-01, UR-04 | Slot yang tidak terpakai bisa dipesan Mahasiswa lain. | UC-06 | AC-21.1 |
| **FR-22** | Ketika Konselor membatalkan janji temu aktif sebelum batas H-2 terlewati, sistem harus mengubah status janji temu tersebut menjadi Dibatalkan. | Must | UR-06 | Pembatalan maksimal H-2 (Laporan M2 Bab 5 poin 4). | UC-07 | AC-22.1 |
| **FR-23** | Jika Konselor membatalkan janji temu aktif setelah batas H-2 terlewati, maka sistem harus menolak pembatalan dan menampilkan pesan “Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang.” | Must | UR-06 | Setelah H-2, jadwal klien dijadwalkan ulang, bukan dibatalkan. | UC-07 | AC-23.1 |
| **FR-24** | Ketika Konselor menjadwalkan ulang janji temu aktif ke slot Tersedia lain miliknya, sistem harus memindahkan janji temu ke slot baru dengan status Dijadwalkan ulang. | Must | UR-06 | Urusan institusi mendadak ditangani dengan reschedule. | UC-07 | AC-24.1 |
| **FR-25** | Ketika janji temu aktif dibatalkan atau dijadwalkan ulang, sistem harus mengubah status slot lama menjadi Ditutup. | Should | UR-06 | Slot saat Konselor berhalangan tidak boleh dipesan lagi. | UC-07 | AC-25.1 |
| **FR-26** | Ketika status janji temu milik seorang Mahasiswa berubah, sistem harus menampilkan notifikasi in-app berisi status baru, tanggal, dan jam sesi di dasbor Mahasiswa tersebut. | Must | UR-06, UR-04 | Status pembatalan atau reschedule harus langsung diketahui klien di aplikasi. | UC-08 | AC-26.1 |
| **FR-27** | Sistem harus menampilkan di dasbor Mahasiswa daftar janji temu miliknya beserta status yang berlaku saat dasbor dibuka. | Must | UR-06 | Klien mengetahui kepastian jadwal tanpa bertanya manual. | UC-08 | AC-27.1 |
| **FR-28** | Ketika jam sistem mencapai pukul 00.00 pada H-1 sebuah janji temu aktif, sistem harus menampilkan notifikasi pengingat in-app di dasbor Mahasiswa dan Konselor yang terlibat. | Must | UR-05 | Pengingat H-1 diminta Narasumber 1 dan 3. | UC-09 | AC-28.1, AC-28.2 |
| **FR-29** | Ketika jam sistem mencapai 30 menit sebelum jam mulai sebuah janji temu aktif, sistem harus menampilkan notifikasi pengingat in-app kedua di dasbor Mahasiswa dan Konselor yang terlibat. | Must | UR-05 | Pengingat 30 menit sebelum sesi diminta Narasumber 3. | UC-09 | AC-29.1 |
| **FR-30** | Jika janji temu tidak lagi aktif ketika waktu pengingat tiba, maka sistem harus melewatkan pengingat untuk janji temu tersebut. | Should | UR-05, UR-06 | Pengingat untuk jadwal yang sudah batal atau pindah akan menyesatkan. | UC-09 | AC-30.1 |
| **FR-31** | Ketika Konselor membuka case notes seorang klien, sistem harus meminta kata sandi khusus sebelum menampilkan isinya. | Must | UR-07, UR-08 | Case notes dilindungi kata sandi khusus. | UC-10 | AC-31.1 |
| **FR-32** | Jika kata sandi khusus yang dimasukkan salah, maka sistem harus menolak akses ke case notes dan menampilkan pesan “Kata sandi salah.” | Must | UR-08 | Data konseling bersifat rahasia. | UC-10 | AC-32.1 |
| **FR-33** | Ketika Konselor menyimpan case notes untuk janji temu klien yang ditanganinya, sistem harus menyimpan catatan tersebut pada riwayat case notes klien beserta tanggal sesi. | Must | UR-07 | Case notes dipakai untuk memantau kemajuan klien dari sesi ke sesi. | UC-10 | AC-33.1 |
| **FR-34** | Sistem harus menampilkan riwayat case notes seorang klien, diurutkan menurut tanggal sesi, hanya kepada Konselor yang menangani klien tersebut. | Must | UR-07, UR-08 | Track record klien hanya untuk konselor yang bersangkutan. | UC-10 | AC-34.1, AC-34.2 |

**Pola kalimat (EARS)**

| Pola | Templat kalimat |
|---|---|
| Selalu | Sistem harus (respons). |
| Kejadian | Ketika (pemicu), sistem harus (respons). |
| Keadaan | Selama (keadaan), sistem harus (respons). |
| Tak diinginkan | Jika (kondisi gagal), maka sistem harus (respons). |
| Opsional | Bila (fitur) aktif, sistem harus (respons). |

**Prioritas MoSCoW:** Must = tanpa ini sistem tidak berguna; Should = penting, tetapi ada jalan lain; Could = dikerjakan bila sempat; Won’t = tidak di versi ini, tetap dicatat. Hal yang berstatus Won’t untuk versi 1.0 dicatat pada daftar “Tidak termasuk” di Subbab 1.2.

### 3.2 Acceptance criteria

Setiap FR punya minimal satu acceptance criteria. Kebutuhan yang penting juga punya satu AC untuk jalur gagal. Data uji yang dipakai pada acceptance criteria: Mahasiswa M1, M2, dan M3 adalah akun Mahasiswa contoh; Konselor K1 dan K2 adalah akun Konselor contoh. Tanggal mengacu pada Desember 2026 (Kamis, 10 Desember 2026; H-2 = Selasa, 8 Desember; H-1 = Rabu, 9 Desember).

| ID | Diberikan (keadaan awal) | Ketika (pemicu) | Maka (hasil yang bisa diamati) |
|---|---|---|---|
| **AC-01.1** | Akun kampus Mahasiswa M1 aktif dengan kata sandi yang benar. | M1 memasukkan akun dan kata sandi, lalu memilih “Masuk”. | Dasbor Mahasiswa tampil berisi daftar janji temu dan notifikasi; menu Kalender, Pengajuan, dan Case Notes tidak tampil. |
| **AC-01.2** | Akun kampus Konselor K1 aktif dengan kata sandi yang benar. | K1 memasukkan akun dan kata sandi, lalu memilih “Masuk”. | Dasbor Konselor – Kalender tampil dengan menu Kalender, Pengajuan, dan Case Notes. |
| **AC-02.1** | Akun kampus Mahasiswa M1 aktif. | M1 memasukkan kata sandi yang salah, lalu memilih “Masuk”. | Pesan “Akun atau kata sandi salah.” tampil; halaman tetap di halaman Masuk dan tidak ada data janji temu yang tampil. |
| **AC-03.1** | K1 memiliki slot 10 Des 09.00–10.00 (Tersedia) dan 10.00–11.00 (Terpesan oleh M1); K2 memiliki slot 10 Des 13.00–14.00. | K1 membuka kalender pada tanggal 10 Desember 2026. | Dua slot milik K1 tampil beserta statusnya; slot milik K2 tidak tampil. |
| **AC-04.1** | K1 belum memiliki slot pada 11 Desember 2026. | K1 menyimpan slot 11 Des 13.00–14.00. | Slot tampil di kalender K1 dengan status Tersedia dan muncul di daftar slot yang dilihat Mahasiswa. |
| **AC-05.1** | K1 memiliki slot 11 Des 13.00–14.00. | K1 menyimpan slot baru 11 Des 13.30–14.30. | Pesan “Slot bentrok dengan jadwal yang sudah ada.” tampil; slot baru tidak tersimpan dan kalender K1 tetap berisi satu slot pada jam tersebut. |
| **AC-06.1** | Slot K1 11 Des 13.00–14.00 berstatus Tersedia. | K1 memilih “Tutup Slot” pada slot tersebut. | Status slot menjadi Ditutup dan slot tidak tampil lagi di daftar slot Mahasiswa. |
| **AC-07.1** | Slot K1 10 Des 10.00–11.00 berstatus Terpesan oleh M1. | K1 membuka kalender tanggal 10 Desember 2026. | Slot tersebut menampilkan pilihan “Batalkan” dan “Jadwalkan Ulang”; pilihan “Tutup Slot” tidak tampil pada slot itu. |
| **AC-08.1** | Pada 11 Desember 2026 K1 memiliki tiga slot: 09.00 (Tersedia), 13.00 (Terpesan), dan 15.00 (Ditutup). | M1 membuka daftar slot tanggal 11 Desember 2026. | Hanya slot 09.00–10.00 yang tampil, lengkap dengan nama K1, tanggal, jam mulai, dan jam selesai. |
| **AC-09.1** | Slot K1 11 Des 09.00–10.00 berstatus Tersedia. | M1 memilih “Pilih” pada slot tersebut. | Formulir pendaftaran tampil dengan keterangan slot: Konselor K1, Jumat 11 Desember 2026, 09.00–10.00. |
| **AC-10.1** | M1 sudah memilih slot Tersedia. | Formulir pendaftaran tampil. | Tepat lima isian tampil: nama, program studi, ringkasan masalah atau alasan konseling, riwayat konseling sebelumnya, dan tingkat urgensi (Reguler/Mendesak). Tidak ada isian data orang tua atau pilihan sesi daring. |
| **AC-11.1** | M1 mengisi nama “Mahasiswa M1”, program studi “Informatika”, tingkat urgensi Reguler, mengosongkan ringkasan masalah, dan mencentang persetujuan. | M1 memilih “Kirim Pengajuan”. | Pengajuan tidak tersimpan; isian ringkasan masalah ditandai “Wajib diisi”. |
| **AC-11.2** | M1 mengisi semua isian wajib dan mengosongkan riwayat konseling sebelumnya, lalu mencentang persetujuan. | M1 memilih “Kirim Pengajuan”. | Pengajuan tersimpan dengan status Menunggu konfirmasi; tidak ada pesan “Wajib diisi”. |
| **AC-12.1** | M1 membuka formulir pendaftaran. | Bagian persetujuan layanan tampil. | Tiga pernyataan tampil (data hanya untuk layanan konseling kampus; hanya diakses Konselor yang menangani; tidak dibagikan kepada pihak ketiga) beserta kotak centang “Saya telah membaca dan menyetujui persetujuan layanan ini.” di atas tombol “Kirim Pengajuan”. |
| **AC-13.1** | Formulir M1 terisi lengkap; kotak persetujuan belum dicentang. | M1 memilih tombol “Kirim Pengajuan”. | Tombol dalam keadaan nonaktif dan tidak ada pengajuan yang tersimpan. |
| **AC-13.2** | Formulir M1 terisi lengkap; kotak persetujuan belum dicentang. | M1 mencentang kotak persetujuan. | Tombol “Kirim Pengajuan” menjadi aktif; bila centang dihapus, tombol kembali nonaktif. |
| **AC-14.1** | M1 mengisi formulir slot K1 11 Des 13.00–14.00 (program studi Informatika, ringkasan masalah “Kesulitan mengatur stres akademik”, urgensi Reguler) dan mencentang persetujuan. | M1 memilih “Kirim Pengajuan”. | Pengajuan tampil di dasbor M1 dengan status Menunggu konfirmasi dan tampil di daftar pengajuan K1. |
| **AC-15.1** | Slot K1 11 Des 13.00–14.00 berstatus Tersedia. | Pengajuan M1 untuk slot tersebut tersimpan. | Status slot menjadi Terpesan; slot tidak tampil lagi di daftar slot yang dibuka M2. |
| **AC-16.1** | M1 dan M2 sama-sama membuka formulir untuk slot K1 11 Des 15.00–16.00; M1 mengirim pengajuan lebih dulu. | M2 memilih “Kirim Pengajuan”. | Pesan “Slot sudah terisi. Silakan pilih slot lain.” tampil kepada M2; pengajuan M2 tidak tersimpan; slot tetap milik pengajuan M1. |
| **AC-17.1** | K1 memiliki tiga pengajuan Menunggu konfirmasi: P1 dari M1 (Reguler), P2 dari M2 (Mendesak), P3 dari M3 (Reguler); K2 memiliki satu pengajuan. | K1 membuka menu Pengajuan. | P2 tampil paling atas dengan label Mendesak, P1 dan P3 tampil di bawahnya; pengajuan milik K2 tidak tampil. |
| **AC-18.1** | Pengajuan P2 dari M2 berstatus Menunggu konfirmasi. | K1 membuka P2. | Kelima isian formulir pendaftaran P2 tampil beserta keterangan slot. |
| **AC-19.1** | Pengajuan P2 berstatus Menunggu konfirmasi. | K1 memilih “Terima”. | Status janji temu P2 menjadi Diterima; P2 tidak tampil lagi di daftar Menunggu konfirmasi; slot tetap Terpesan. |
| **AC-20.1** | Pengajuan P3 dari M3 berstatus Menunggu konfirmasi. | K1 memilih “Tolak”. | Status janji temu P3 menjadi Ditolak dan P3 tidak tampil lagi di daftar Menunggu konfirmasi. |
| **AC-21.1** | Pengajuan P3 untuk slot K1 14 Des 13.00–14.00 baru saja ditolak. | M1 membuka daftar slot tanggal 14 Desember 2026. | Slot 14 Des 13.00–14.00 tampil kembali dengan status Tersedia. |
| **AC-22.1** | Janji temu M1 dengan K1 pada Kamis, 10 Des 10.00 berstatus Diterima; hari ini Selasa, 8 Desember 2026 pukul 15.00. | K1 memilih “Batalkan” pada janji temu tersebut. | Status janji temu menjadi Dibatalkan. |
| **AC-23.1** | Janji temu M1 dengan K1 pada Kamis, 10 Des 10.00 berstatus Diterima; hari ini Rabu, 9 Desember 2026. | K1 memilih “Batalkan” pada janji temu tersebut. | Pesan “Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang.” tampil; status janji temu tetap Diterima. |
| **AC-24.1** | Janji temu M1 pada Kamis, 10 Des 10.00 berstatus Diterima; K1 memiliki slot Tersedia Jumat, 11 Des 09.00–10.00. | K1 memilih “Jadwalkan Ulang”, memilih slot 11 Des 09.00, lalu memilih “Simpan Jadwal Baru”. | Janji temu tampil pada 11 Des 09.00–10.00 dengan status Dijadwalkan ulang; slot 11 Des 09.00 berstatus Terpesan. |
| **AC-25.1** | Janji temu M1 pada 10 Des 10.00 baru saja dibatalkan (AC-22.1) atau dijadwalkan ulang (AC-24.1). | K1 membuka kalender tanggal 10 Desember 2026 dan M2 membuka daftar slot tanggal yang sama. | Slot 10 Des 10.00–11.00 berstatus Ditutup di kalender K1 dan tidak tampil di daftar slot M2. |
| **AC-26.1** | Janji temu M1 pada 10 Des 10.00 baru saja dijadwalkan ulang ke 11 Des 09.00. | M1 membuka dasbor. | Notifikasi berisi status Dijadwalkan ulang, tanggal 11 Desember 2026, dan jam 09.00 tampil di dasbor M1. |
| **AC-27.1** | M1 memiliki dua janji temu (satu Menunggu konfirmasi, satu Dibatalkan); M2 memiliki satu janji temu. | M1 membuka dasbor. | Dua janji temu milik M1 tampil dengan status masing-masing; janji temu milik M2 tidak tampil. |
| **AC-28.1** | Janji temu M1 dengan K1 pada Kamis, 10 Des 10.00 berstatus Diterima. | Jam sistem mencapai Rabu, 9 Desember 2026 pukul 00.00. | Notifikasi pengingat H-1 tampil di dasbor M1 dan dasbor K1. |
| **AC-28.2** | Janji temu M1 pada Kamis, 10 Des 10.00 telah dijadwalkan ulang ke Jumat, 11 Des 09.00. | Jam sistem mencapai Rabu, 9 Des 00.00, lalu Kamis, 10 Des 00.00. | Tidak ada pengingat pada Rabu 00.00 untuk jadwal lama; pengingat H-1 tampil pada Kamis 00.00 untuk jadwal baru. |
| **AC-29.1** | Janji temu M1 dengan K1 pada Kamis, 10 Des 10.00 berstatus Diterima. | Jam sistem mencapai Kamis, 10 Desember 2026 pukul 09.30. | Notifikasi pengingat kedua tampil di dasbor M1 dan dasbor K1. |
| **AC-30.1** | Janji temu M1 pada Kamis, 10 Des 10.00 telah dibatalkan pada Selasa, 8 Desember 2026. | Jam sistem mencapai Rabu, 9 Des 00.00 dan Kamis, 10 Des 09.30. | Tidak ada notifikasi pengingat untuk janji temu tersebut di dasbor M1 maupun K1. |
| **AC-31.1** | K1 sudah masuk ke sistem dan merupakan Konselor yang menangani M1. | K1 membuka case notes M1. | Isian kata sandi khusus tampil; isi case notes belum tampil. |
| **AC-32.1** | Isian kata sandi khusus untuk case notes M1 tampil. | K1 memasukkan kata sandi yang salah, lalu memilih “Buka Case Notes”. | Pesan “Kata sandi salah.” tampil dan isi case notes tidak tampil. |
| **AC-33.1** | K1 sudah memasukkan kata sandi khusus yang benar; janji temu M1 pada 10 Des 10.00 berstatus Diterima. | K1 menulis catatan sesi dan memilih “Simpan Catatan”. | Catatan tampil di riwayat case notes M1 dengan tanggal sesi 10 Desember 2026. |
| **AC-34.1** | K1 sudah menulis case notes M1 untuk sesi 3 Desember dan 10 Desember 2026. | K1 membuka riwayat case notes M1 dengan kata sandi khusus yang benar. | Kedua catatan tampil berurutan menurut tanggal sesi: 3 Desember, lalu 10 Desember 2026. |
| **AC-34.2** | K2 tidak pernah menangani M1; M1 sudah masuk dengan akunnya. | K2 dan M1 masing-masing mencoba membuka riwayat case notes M1, melalui menu maupun alamat halaman langsung. | Kedua percobaan ditolak dan isi case notes M1 tidak tampil. |

### 3.3 Diagram use case

`lihat docs/gambar/usecase.png`

*Gambar 1. Diagram use case Sistem Layanan Konseling Kampus*

Diagram memuat:

- **Batas sistem:** kotak berlabel “Sistem Layanan Konseling Kampus”; ketiga aktor berada di luar kotak.

- **Use case bernomor:** UC-01 sampai UC-10, masing-masing kata kerja + objek dari sudut pandang aktor, sama dengan nomor pada skenario (Subbab 3.4) dan tabel FR (Subbab 3.1).

- **Notasi aktor sesuai jenisnya:** stickman untuk Mahasiswa dan Konselor (manusia); clockhead untuk Waktu (pemicu pengingat H-1 dan 30 menit sebelum sesi). Konselor Mahasiswa dan Konselor Ahli digambarkan sebagai satu aktor Konselor karena hak aksesnya sama (keputusan lingkup 5).

- **Relasi:** «include» dari UC-03 Memesan janji temu (use case dasar) ke UC-04 Mengisi formulir pendaftaran dan UC-05 Menyetujui persetujuan layanan, karena keduanya selalu dijalankan saat memesan.

### 3.4 Skenario use case

Buat satu skenario untuk setiap use case utama. Nomor UC harus sama dengan nomor di diagram. Setiap tabel berikut memuat skenario normal, skenario alternatif (cara lain yang tetap berhasil), dan skenario tidak normal (jalur ketika tujuan gagal dan sistem harus bereaksi).

| Nama Use Case | Masuk ke sistem |
|---|---|
| No. Usecase | UC-01 |
| Aktor | Mahasiswa, Konselor |
| Tujuan | Membuka dasbor sesuai peran dengan akun kampus. |
| Deskripsi | Pengguna memasukkan akun kampus dan kata sandi untuk membuka dasbor sesuai perannya. |
| Kondisi Awal | Pengguna memiliki akun kampus aktif dan belum masuk ke sistem. |
| Trigger | Pengguna membuka sistem melalui peramban web. |
| Kebutuhan terkait | FR-01, FR-02, NFR-02, NFR-07 |
| **Skenario Normal 1 “Mahasiswa masuk”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa membuka halaman Masuk melalui peramban web. | 2. Sistem menampilkan isian akun kampus dan kata sandi. |
| 3. Mahasiswa mengisi akun kampus dan kata sandi, lalu memilih “Masuk”. | 4. Sistem mencocokkan akun dan kata sandi, lalu menampilkan Dasbor Mahasiswa. |
| **Kondisi akhir Skenario Normal 1: Mahasiswa berada di Dasbor Mahasiswa dan melihat janji temu serta notifikasinya.** |  |
| **Skenario Alternatif-1 “Konselor masuk”** |  |
| Aktor | Sistem/Software |
| 1. Konselor mengisi akun kampus dan kata sandi, lalu memilih “Masuk”. | 2. Sistem mencocokkan akun dan kata sandi serta mengenali peran Konselor. |
|  | 3. Sistem menampilkan Dasbor Konselor – Kalender. |
| **Kondisi akhir Skenario Alternatif-1: Konselor berada di Dasbor Konselor dengan kalender miliknya.** |  |
| **Skenario Tidak Normal-1 “Kata sandi salah”** |  |
| Aktor | Sistem/Software |
| 1. Pengguna mengisi akun kampus dengan kata sandi yang salah, lalu memilih “Masuk”. | 2. Sistem menolak masuk dan menampilkan pesan “Akun atau kata sandi salah.” |
| 3. Pengguna mengisi ulang kata sandi. |  |
| **Kondisi akhir Skenario Tidak Normal-1: Pengguna tetap di halaman Masuk; tidak ada data yang ditampilkan.** |  |

| Nama Use Case | Mengelola slot ketersediaan |
|---|---|
| No. Usecase | UC-02 |
| Aktor | Konselor |
| Tujuan | Membuka dan menutup waktu luang untuk konseling tanpa jadwal bentrok. |
| Deskripsi | Konselor menambah slot baru atau menutup slot pada kalender miliknya. |
| Kondisi Awal | Konselor sudah masuk ke sistem (UC-01). |
| Trigger | Konselor membuka menu Kalender. |
| Kebutuhan terkait | FR-03, FR-04, FR-05, FR-06, FR-07, NFR-06 |
| **Skenario Normal 1 “Menambah slot”** |  |
| Aktor | Sistem/Software |
| 1. Konselor membuka menu Kalender. | 2. Sistem menampilkan kalender berisi slot dan janji temu Konselor per tanggal. |
| 3. Konselor mengisi tanggal 11/12/2026, jam mulai 13.00, dan jam selesai 14.00 pada bagian “Tambah Slot”, lalu memilih “Simpan Slot”. | 4. Sistem memeriksa bahwa slot tidak bentrok dengan slot lain milik Konselor. |
|  | 5. Sistem menambahkan slot ke kalender dengan status Tersedia. |
| **Kondisi akhir Skenario Normal 1: Slot baru berstatus Tersedia dan tampil di daftar slot Mahasiswa.** |  |
| **Skenario Alternatif-1 “Menutup slot Tersedia”** |  |
| Aktor | Sistem/Software |
| 1. Konselor memilih “Tutup Slot” pada slot 11 Des 13.00–14.00 yang berstatus Tersedia. | 2. Sistem mengubah status slot menjadi Ditutup. |
| **Kondisi akhir Skenario Alternatif-1: Slot tidak lagi tampil di daftar slot Mahasiswa.** |  |
| **Skenario Tidak Normal-1 “Slot bentrok”** |  |
| Aktor | Sistem/Software |
| 1. Konselor menyimpan slot 11/12/2026 13.30–14.30, padahal sudah ada slot 13.00–14.00 pada tanggal yang sama. | 2. Sistem menolak penyimpanan dan menampilkan pesan “Slot bentrok dengan jadwal yang sudah ada.” |
| **Kondisi akhir Skenario Tidak Normal-1: Kalender tidak berubah; slot 13.30–14.30 tidak tersimpan.** |  |

| Nama Use Case | Memesan janji temu |
|---|---|
| No. Usecase | UC-03 |
| Aktor | Mahasiswa |
| Tujuan | Mendapat jadwal sesi konseling pada slot yang masih kosong. |
| Deskripsi | Mahasiswa memilih slot Tersedia, mengisi formulir pendaftaran (UC-04), menyetujui persetujuan layanan (UC-05), lalu mengirim pengajuan. |
| Kondisi Awal | Mahasiswa sudah masuk ke sistem; ada minimal satu slot Tersedia. |
| Trigger | Mahasiswa memilih “Pesan Janji Temu” di dasbor. |
| Kebutuhan terkait | FR-08, FR-09, FR-14, FR-15, FR-16, NFR-03, NFR-06 |
| **Skenario Normal 1 “Memesan slot”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa memilih “Pesan Janji Temu”. | 2. Sistem menampilkan daftar slot Tersedia beserta nama Konselor, tanggal, dan jam. |
| 3. Mahasiswa memilih tanggal Jumat, 11 Desember 2026, lalu memilih slot Konselor K1 pukul 13.00–14.00. | 4. Sistem menampilkan formulir pendaftaran untuk slot tersebut. |
| 5. Mahasiswa mengisi formulir pendaftaran (UC-04). |  |
| 6. Mahasiswa membaca dan mencentang persetujuan layanan (UC-05), lalu memilih “Kirim Pengajuan”. | 7. Sistem menyimpan pengajuan dengan status Menunggu konfirmasi. |
|  | 8. Sistem mengubah status slot menjadi Terpesan. |
| **Kondisi akhir Skenario Normal 1: Pengajuan tampil di dasbor Mahasiswa dengan status Menunggu konfirmasi dan di daftar pengajuan Konselor K1; slot tidak tampil lagi bagi Mahasiswa lain.** |  |
| **Skenario Alternatif-1 “Memilih tanggal lain”** |  |
| Aktor | Sistem/Software |
| 1. Pada daftar slot, Mahasiswa memilih tanggal Kamis, 10 Desember 2026. | 2. Sistem menampilkan pesan “Tidak ada slot Tersedia pada tanggal ini.” |
| 3. Mahasiswa memilih tanggal Senin, 14 Desember 2026, lalu memilih slot yang Tersedia. | 4. Sistem menampilkan formulir pendaftaran; langkah berikutnya sama dengan Skenario Normal 1 langkah 5–8. |
| **Kondisi akhir Skenario Alternatif-1: Pengajuan tersimpan untuk slot 14 Desember 2026 dengan status Menunggu konfirmasi.** |  |
| **Skenario Tidak Normal-1 “Slot sudah diambil Mahasiswa lain”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa M2 mengirim pengajuan untuk slot K1 11 Des 15.00–16.00 setelah Mahasiswa M1 lebih dulu mengirim pengajuan untuk slot yang sama. | 2. Sistem menolak pengajuan M2 dan menampilkan pesan “Slot sudah terisi. Silakan pilih slot lain.” |
|  | 3. Sistem kembali menampilkan daftar slot Tersedia. |
| **Kondisi akhir Skenario Tidak Normal-1: Pengajuan M2 tidak tersimpan; slot tetap milik pengajuan M1.** |  |

| Nama Use Case | Mengisi formulir pendaftaran |
|---|---|
| No. Usecase | UC-04 |
| Aktor | Mahasiswa |
| Tujuan | Memberi Konselor gambaran awal (asesmen awal) sebelum sesi tatap muka. |
| Deskripsi | Mahasiswa mengisi lima isian formulir pendaftaran sebagai bagian dari UC-03 («include»). |
| Kondisi Awal | Mahasiswa sudah memilih slot Tersedia (UC-03). |
| Trigger | Sistem menampilkan formulir pendaftaran. |
| Kebutuhan terkait | FR-09, FR-10, FR-11, NFR-02 |
| **Skenario Normal 1 “Mengisi formulir lengkap”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa mengisi nama “Mahasiswa M1” dan program studi “Informatika”. |  |
| 2. Mahasiswa mengisi ringkasan masalah “Kesulitan mengatur stres akademik” dan riwayat konseling “Pernah konseling 1 kali pada semester lalu”. |  |
| 3. Mahasiswa memilih tingkat urgensi Reguler. | 4. Sistem menampilkan pilihan Reguler sebagai pilihan aktif dan menampilkan bagian persetujuan layanan di bawah formulir. |
| **Kondisi akhir Skenario Normal 1: Formulir terisi lengkap dan siap dikirim setelah persetujuan layanan dicentang (UC-05).** |  |
| **Skenario Alternatif-1 “Tanpa riwayat konseling, urgensi Mendesak”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa mengisi nama, program studi, dan ringkasan masalah, mengosongkan riwayat konseling sebelumnya, lalu memilih tingkat urgensi Mendesak. |  |
| 2. Mahasiswa mencentang persetujuan layanan dan memilih “Kirim Pengajuan”. | 3. Sistem menerima formulir karena riwayat konseling sebelumnya bukan isian wajib. |
|  | 4. Sistem menyimpan pengajuan dengan label Mendesak. |
| **Kondisi akhir Skenario Alternatif-1: Pengajuan tampil di urutan teratas daftar pengajuan Konselor (FR-17).** |  |
| **Skenario Tidak Normal-1 “Isian wajib kosong”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa mengosongkan ringkasan masalah, mencentang persetujuan layanan, lalu memilih “Kirim Pengajuan”. | 2. Sistem menolak pengiriman dan menandai isian ringkasan masalah dengan pesan “Wajib diisi”. |
| **Kondisi akhir Skenario Tidak Normal-1: Pengajuan tidak tersimpan; Mahasiswa tetap berada di formulir.** |  |

| Nama Use Case | Menyetujui persetujuan layanan |
|---|---|
| No. Usecase | UC-05 |
| Aktor | Mahasiswa |
| Tujuan | Memberi persetujuan eksplisit atas pemakaian data sebelum pengajuan dikirim. |
| Deskripsi | Mahasiswa membaca teks persetujuan layanan dan mencentang kotak persetujuan sebagai bagian dari UC-03 («include»). |
| Kondisi Awal | Formulir pendaftaran sedang tampil (UC-04). |
| Trigger | Mahasiswa sampai pada bagian Persetujuan Layanan. |
| Kebutuhan terkait | FR-12, FR-13, NFR-03 |
| **Skenario Normal 1 “Menyetujui persetujuan layanan”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa membaca tiga pernyataan persetujuan layanan. | 2. Sistem menampilkan tombol “Kirim Pengajuan” dalam keadaan nonaktif. |
| 3. Mahasiswa mencentang “Saya telah membaca dan menyetujui persetujuan layanan ini.” | 4. Sistem mengaktifkan tombol “Kirim Pengajuan”. |
| 5. Mahasiswa memilih “Kirim Pengajuan” (kembali ke UC-03). |  |
| **Kondisi akhir Skenario Normal 1: Pengajuan terkirim dengan persetujuan layanan tercentang.** |  |
| **Skenario Alternatif-1 “Membaca ulang sebelum menyetujui”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa mencentang kotak persetujuan, lalu menghapus centang untuk membaca ulang teks persetujuan. | 2. Sistem kembali menonaktifkan tombol “Kirim Pengajuan”. |
| 3. Mahasiswa mencentang kotak persetujuan lagi. | 4. Sistem mengaktifkan tombol “Kirim Pengajuan”. |
| **Kondisi akhir Skenario Alternatif-1: Tombol “Kirim Pengajuan” aktif dan Mahasiswa melanjutkan pengiriman.** |  |
| **Skenario Tidak Normal-1 “Tidak menyetujui”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa tidak mencentang kotak persetujuan dan menekan tombol “Kirim Pengajuan”. | 2. Sistem tidak memproses tekanan tombol karena tombol nonaktif. |
| 3. Mahasiswa kembali ke Dasbor. | 4. Sistem menampilkan Dasbor Mahasiswa tanpa pengajuan baru. |
| **Kondisi akhir Skenario Tidak Normal-1: Tidak ada pengajuan yang tersimpan; slot tetap Tersedia.** |  |

| Nama Use Case | Menyaring pengajuan janji temu |
|---|---|
| No. Usecase | UC-06 |
| Aktor | Konselor |
| Tujuan | Memutuskan pengajuan yang diterima dengan mendahulukan kasus Mendesak. |
| Deskripsi | Konselor melihat daftar pengajuan, membuka detail formulir, lalu memilih Terima atau Tolak. |
| Kondisi Awal | Konselor sudah masuk; ada pengajuan Menunggu konfirmasi pada slot miliknya. |
| Trigger | Konselor membuka menu Pengajuan. |
| Kebutuhan terkait | FR-17, FR-18, FR-19, FR-20, FR-21, NFR-02, NFR-06 |
| **Skenario Normal 1 “Menerima pengajuan Mendesak”** |  |
| Aktor | Sistem/Software |
| 1. Konselor K1 membuka menu Pengajuan. | 2. Sistem menampilkan daftar pengajuan Menunggu konfirmasi pada slot milik K1, dengan pengajuan Mendesak di urutan teratas. |
| 3. K1 membuka pengajuan Mahasiswa M2 yang berlabel Mendesak. | 4. Sistem menampilkan seluruh isian formulir pendaftaran M2. |
| 5. K1 memilih “Terima”. | 6. Sistem mengubah status janji temu menjadi Diterima. |
|  | 7. Sistem menampilkan notifikasi status Diterima di dasbor M2. |
| **Kondisi akhir Skenario Normal 1: Janji temu M2 menjadi janji temu aktif; slot tetap Terpesan.** |  |
| **Skenario Alternatif-1 “Menolak pengajuan”** |  |
| Aktor | Sistem/Software |
| 1. K1 membuka pengajuan Mahasiswa M3 (Reguler) dan memilih “Tolak”. | 2. Sistem mengubah status janji temu menjadi Ditolak. |
|  | 3. Sistem mengubah status slot menjadi Tersedia. |
|  | 4. Sistem menampilkan notifikasi status Ditolak di dasbor M3. |
| **Kondisi akhir Skenario Alternatif-1: Pengajuan M3 tidak tampil lagi di daftar Menunggu konfirmasi; slot bisa dipesan Mahasiswa lain.** |  |
| **Skenario Tidak Normal-1 “Membuka pengajuan milik Konselor lain”** |  |
| Aktor | Sistem/Software |
| 1. Konselor K2 membuka alamat halaman pengajuan M2 yang ditujukan ke slot milik K1. | 2. Sistem menolak akses dan menampilkan pesan “Anda tidak memiliki akses ke pengajuan ini.” |
| **Kondisi akhir Skenario Tidak Normal-1: Isi formulir M2 tidak tampil kepada K2.** |  |

| Nama Use Case | Membatalkan atau menjadwalkan ulang janji temu |
|---|---|
| No. Usecase | UC-07 |
| Aktor | Konselor |
| Tujuan | Menyesuaikan jadwal ketika Konselor berhalangan, tanpa membuat klien menunggu. |
| Deskripsi | Konselor membatalkan janji temu aktif sebelum batas H-2 terlewati, atau memindahkannya ke slot lain miliknya. |
| Kondisi Awal | Konselor sudah masuk; ada janji temu aktif di kalender Konselor. |
| Trigger | Konselor memilih “Batalkan” atau “Jadwalkan Ulang” pada janji temu di kalender. |
| Kebutuhan terkait | FR-22, FR-23, FR-24, FR-25, NFR-05 |
| **Skenario Normal 1 “Membatalkan sebelum batas H-2”** |  |
| Aktor | Sistem/Software |
| 1. Pada Selasa, 8 Desember 2026 pukul 15.00, Konselor K1 memilih “Batalkan” pada janji temu Kamis, 10 Desember 2026 pukul 10.00 dengan Mahasiswa M1. | 2. Sistem memeriksa bahwa batas H-2 (8 Desember 2026 pukul 23.59) belum terlewati. |
|  | 3. Sistem mengubah status janji temu menjadi Dibatalkan dan status slot menjadi Ditutup. |
|  | 4. Sistem menampilkan notifikasi pembatalan di dasbor M1. |
| **Kondisi akhir Skenario Normal 1: Janji temu berstatus Dibatalkan; tidak ada pengingat untuk janji temu ini.** |  |
| **Skenario Alternatif-1 “Menjadwalkan ulang”** |  |
| Aktor | Sistem/Software |
| 1. K1 memilih “Jadwalkan Ulang” pada janji temu Kamis, 10 Desember 2026 pukul 10.00. | 2. Sistem menampilkan daftar slot Tersedia milik K1. |
| 3. K1 memilih slot Jumat, 11 Desember 2026 pukul 09.00–10.00, lalu memilih “Simpan Jadwal Baru”. | 4. Sistem memindahkan janji temu ke slot baru dengan status Dijadwalkan ulang; slot baru menjadi Terpesan dan slot lama menjadi Ditutup. |
|  | 5. Sistem menampilkan notifikasi perubahan jadwal di dasbor M1. |
| **Kondisi akhir Skenario Alternatif-1: Janji temu aktif pada 11 Desember 2026 pukul 09.00; pengingat mengikuti jadwal baru.** |  |
| **Skenario Tidak Normal-1 “Membatalkan setelah batas H-2”** |  |
| Aktor | Sistem/Software |
| 1. Pada Rabu, 9 Desember 2026, K1 memilih “Batalkan” pada janji temu Kamis, 10 Desember 2026. | 2. Sistem menolak pembatalan dan menampilkan pesan “Pembatalan kurang dari H-2 tidak diizinkan. Gunakan Jadwalkan Ulang.” |
| 3. K1 memilih “Jadwalkan Ulang” dan melanjutkan Skenario Alternatif-1 mulai langkah 2. |  |
| **Kondisi akhir Skenario Tidak Normal-1: Janji temu tidak dibatalkan; statusnya tetap Diterima sampai dijadwalkan ulang.** |  |

| Nama Use Case | Melihat status janji temu dan notifikasi |
|---|---|
| No. Usecase | UC-08 |
| Aktor | Mahasiswa, Konselor |
| Tujuan | Mengetahui status janji temu dan pengingat tanpa bertanya manual. |
| Deskripsi | Pengguna membuka dasbor untuk melihat daftar janji temu dan notifikasi in-app. |
| Kondisi Awal | Pengguna sudah masuk ke sistem. |
| Trigger | Pengguna membuka menu Dasbor. |
| Kebutuhan terkait | FR-26, FR-27, NFR-02 |
| **Skenario Normal 1 “Mahasiswa melihat status”** |  |
| Aktor | Sistem/Software |
| 1. Mahasiswa M1 membuka menu Dasbor. | 2. Sistem menampilkan daftar janji temu milik M1 beserta status yang berlaku. |
|  | 3. Sistem menampilkan notifikasi in-app berisi perubahan status dan pengingat. |
| 4. M1 membaca notifikasi bahwa sesi 10 Des 10.00 dijadwalkan ulang ke 11 Des 09.00. |  |
| **Kondisi akhir Skenario Normal 1: M1 mengetahui jadwal dan status janji temunya.** |  |
| **Skenario Alternatif-1 “Konselor melihat pengingat”** |  |
| Aktor | Sistem/Software |
| 1. Konselor K1 membuka Dasbor Konselor – Kalender. | 2. Sistem menampilkan panel notifikasi berisi pengingat sesi yang akan datang. |
| **Kondisi akhir Skenario Alternatif-1: K1 mengetahui sesi yang akan datang.** |  |
| **Skenario Tidak Normal-1 “Mengakses janji temu milik Mahasiswa lain”** |  |
| Aktor | Sistem/Software |
| 1. M1 membuka alamat halaman janji temu milik Mahasiswa M2. | 2. Sistem menolak akses dan menampilkan pesan “Anda tidak memiliki akses ke janji temu ini.” |
| **Kondisi akhir Skenario Tidak Normal-1: Data janji temu M2 tidak tampil kepada M1.** |  |

| Nama Use Case | Mengirim pengingat jadwal |
|---|---|
| No. Usecase | UC-09 |
| Aktor | Waktu |
| Tujuan | Memastikan Mahasiswa dan Konselor tidak melewatkan sesi. |
| Deskripsi | Pada pukul 00.00 H-1 dan 30 menit sebelum sesi, sistem menampilkan pengingat in-app di dasbor kedua pihak. |
| Kondisi Awal | Ada janji temu aktif. |
| Trigger | Jam sistem mencapai pukul 00.00 pada H-1 atau 30 menit sebelum jam mulai sesi. |
| Kebutuhan terkait | FR-28, FR-29, FR-30, NFR-04 |
| **Skenario Normal 1 “Pengingat H-1”** |  |
| Aktor | Sistem/Software |
| 1. Jam sistem mencapai Rabu, 9 Desember 2026 pukul 00.00 (H-1 untuk sesi Kamis, 10 Desember 2026 pukul 10.00). | 2. Sistem memeriksa bahwa janji temu masih aktif. |
|  | 3. Sistem menampilkan notifikasi pengingat H-1 di dasbor Mahasiswa M1 dan Konselor K1. |
| **Kondisi akhir Skenario Normal 1: Pengingat H-1 tampil di kedua dasbor.** |  |
| **Skenario Normal 2 “Pengingat 30 menit sebelum sesi”** |  |
| Aktor | Sistem/Software |
| 1. Jam sistem mencapai Kamis, 10 Desember 2026 pukul 09.30. | 2. Sistem memeriksa bahwa janji temu masih aktif. |
|  | 3. Sistem menampilkan notifikasi pengingat kedua di dasbor M1 dan K1. |
| **Kondisi akhir Skenario Normal 2: Pengingat kedua tampil di kedua dasbor.** |  |
| **Skenario Alternatif-1 “Janji temu sudah dijadwalkan ulang”** |  |
| Aktor | Sistem/Software |
| 1. Jam sistem mencapai Rabu, 9 Desember 2026 pukul 00.00, padahal janji temu sudah dipindahkan ke Jumat, 11 Desember 2026 pukul 09.00. | 2. Sistem melewatkan pengingat untuk jadwal lama. |
| 3. Jam sistem mencapai Kamis, 10 Desember 2026 pukul 00.00. | 4. Sistem menampilkan pengingat H-1 untuk jadwal baru di dasbor M1 dan K1. |
| **Kondisi akhir Skenario Alternatif-1: Pengingat mengikuti jadwal baru.** |  |
| **Skenario Tidak Normal-1 “Janji temu sudah dibatalkan”** |  |
| Aktor | Sistem/Software |
| 1. Jam sistem mencapai H-1 untuk janji temu yang dibatalkan Konselor pada Selasa, 8 Desember 2026. | 2. Sistem melewatkan pengingat karena janji temu tidak lagi aktif. |
| **Kondisi akhir Skenario Tidak Normal-1: Tidak ada pengingat untuk janji temu yang dibatalkan.** |  |

| Nama Use Case | Mengelola case notes |
|---|---|
| No. Usecase | UC-10 |
| Aktor | Konselor |
| Tujuan | Mencatat dan memantau perkembangan klien dari sesi ke sesi secara rahasia. |
| Deskripsi | Konselor memasukkan kata sandi khusus, membaca riwayat case notes, lalu menulis catatan sesi. |
| Kondisi Awal | Konselor sudah masuk dan merupakan Konselor yang menangani klien. |
| Trigger | Konselor membuka menu Case Notes dan memilih klien. |
| Kebutuhan terkait | FR-31, FR-32, FR-33, FR-34, NFR-01, NFR-03 |
| **Skenario Normal 1 “Menulis case notes”** |  |
| Aktor | Sistem/Software |
| 1. Konselor K1 membuka menu Case Notes dan memilih klien Mahasiswa M1. | 2. Sistem meminta kata sandi khusus. |
| 3. K1 memasukkan kata sandi khusus yang benar dan memilih “Buka Case Notes”. | 4. Sistem menampilkan riwayat case notes M1, diurutkan menurut tanggal sesi. |
| 5. K1 menulis catatan sesi Kamis, 10 Desember 2026, lalu memilih “Simpan Catatan”. | 6. Sistem menyimpan catatan pada riwayat case notes M1 dengan tanggal 10 Desember 2026. |
| **Kondisi akhir Skenario Normal 1: Catatan baru tampil di riwayat case notes M1 dan hanya bisa dibuka K1.** |  |
| **Skenario Alternatif-1 “Membaca riwayat sebelum sesi”** |  |
| Aktor | Sistem/Software |
| 1. K1 membuka case notes M1 dan memasukkan kata sandi khusus yang benar. | 2. Sistem menampilkan riwayat case notes M1. |
| 3. K1 membaca catatan sesi 3 Desember 2026, lalu kembali ke Kalender tanpa menulis catatan. |  |
| **Kondisi akhir Skenario Alternatif-1: Riwayat case notes M1 tidak berubah.** |  |
| **Skenario Tidak Normal-1 “Kata sandi khusus salah”** |  |
| Aktor | Sistem/Software |
| 1. K1 memasukkan kata sandi khusus yang salah dan memilih “Buka Case Notes”. | 2. Sistem menolak akses dan menampilkan pesan “Kata sandi salah.” |
| **Kondisi akhir Skenario Tidak Normal-1: Isi case notes tidak tampil.** |  |
| **Skenario Tidak Normal-2 “Diakses Konselor lain”** |  |
| Aktor | Sistem/Software |
| 1. Konselor K2, yang tidak pernah menangani M1, mencoba membuka case notes M1. | 2. Sistem menolak akses dan tidak menampilkan isi case notes M1. |
| **Kondisi akhir Skenario Tidak Normal-2: Case notes M1 tetap hanya bisa dibuka K1.** |  |

## Bab 4 Kebutuhan non-fungsional

Setiap kebutuhan non-fungsional wajib punya **ukuran** yang bisa diuji: angka, batas waktu, atau aturan yang bisa dicek. Angka berasal dari elisitasi, bukan dikarang tim.

Seluruh ukuran berasal dari aturan pada Laporan M2: akses case notes terbatas pada 1 Konselor yang menangani dengan kata sandi khusus dan kerahasiaan 100% (Bab 6 KNF 1), 0 pengiriman data ke pihak ketiga sesuai UU PDP (Bab 1 poin 3), pengingat in-app H-1 dan 30 menit sebelum sesi (Bab 5 poin 4 dan Bab 1 poin 5), batas pembatalan H-2 oleh Konselor (Bab 5 poin 4), serta pengoperasian di peramban web tanpa buku panduan (Bab 1 poin 4 dan Bab 6 KNF 2). Tidak ada NFR kinerja (waktu respons) karena Laporan M2 tidak memuat angka tersebut.

| ID | Kategori | Pernyataan terukur | Prioritas | Sumber | AC |
|---|---|---|---|---|---|
| **NFR-01** | Keamanan | Sistem harus membatasi akses case notes seorang klien hanya untuk 1 Konselor yang menangani klien tersebut, sehingga 100% percobaan akses oleh pengguna lain ditolak. | Must | UR-07, UR-08 | AC-N01.1 |
| **NFR-02** | Keamanan | Sistem harus menampilkan data identitas dan isi formulir pendaftaran klien hanya kepada pengguna yang sudah masuk dengan kata sandi, yaitu Mahasiswa pemilik data dan Konselor pemilik slot; 0 halaman berisi data klien tampil kepada pengguna lain atau pengguna yang belum masuk. | Must | UR-08 | AC-N02.1, AC-N02.2 |
| **NFR-03** | Keamanan | Sistem harus mengirim 0 data pribadi klien kepada pihak ketiga, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. | Must | UR-08 | AC-N03.1 |
| **NFR-04** | Keandalan | Selama janji temu berstatus aktif, sistem harus menampilkan pengingat in-app pada pukul 00.00 H-1 dan 30 menit sebelum jam mulai sesi untuk 100% janji temu aktif. | Must | UR-05 | AC-N04.1 |
| **NFR-05** | Keandalan | Jika Konselor membatalkan janji temu setelah batas H-2 terlewati, maka sistem harus menolak pembatalan tersebut, sehingga 0 pembatalan kurang dari H-2 tersimpan. | Must | UR-06 | AC-N05.1 |
| **NFR-06** | Kemudahan | Sistem harus menyajikan alur tugas utama yang bisa diselesaikan pengguna baru tanpa membaca buku panduan dan tanpa bantuan orang lain: Mahasiswa memesan janji temu (UC-03), Konselor menambah slot (UC-02) dan menyaring pengajuan (UC-06). | Must | UR-09 | AC-N06.1 |
| **NFR-07** | Portabilitas | Sistem harus berjalan di peramban web tanpa pemasangan aplikasi atau plugin tambahan di perangkat pengguna. | Must | UR-09 | AC-N07.1 |

Acceptance criteria kebutuhan non-fungsional (AC-Nnn.m):

| ID | Diberikan (keadaan awal) | Ketika (pemicu) | Maka (hasil yang bisa diamati) |
|---|---|---|---|
| **AC-N01.1** | K1 sudah menulis case notes M1. | M1, M2, dan K2 masing-masing mencoba membuka case notes M1, melalui menu maupun alamat halaman langsung. | 3 dari 3 percobaan ditolak (100%); hanya K1, setelah memasukkan kata sandi khusus, yang bisa membuka case notes M1. |
| **AC-N02.1** | Penguji belum masuk ke sistem. | Penguji membuka langsung alamat halaman dasbor, daftar pengajuan, detail pengajuan, dan case notes. | 0 halaman menampilkan data klien; setiap alamat mengarah ke halaman Masuk. |
| **AC-N02.2** | M1 dan K2 sudah masuk; janji temu M2 berada pada slot milik K1. | M1 membuka alamat halaman janji temu M2, dan K2 membuka alamat halaman pengajuan M2. | Kedua akses ditolak dengan pesan tidak memiliki akses; data M2 tidak tampil. |
| **AC-N03.1** | Penguji merekam lalu lintas jaringan peramban. | Penguji menjalankan seluruh skenario normal UC-01 sampai UC-10. | 0 permintaan berisi data pribadi klien yang menuju alamat di luar sistem. |
| **AC-N04.1** | Tiga janji temu aktif pada Kamis, 10 Desember 2026 pukul 09.00, 10.00, dan 13.00. | Jam sistem berjalan dari Rabu, 9 Des 00.00 sampai Kamis, 10 Des 13.00. | 6 dari 6 pengingat (3 pengingat H-1 dan 3 pengingat 30 menit) tampil di dasbor Mahasiswa dan Konselor terkait. |
| **AC-N05.1** | Hari ini Rabu, 9 Desember 2026; K1 memiliki janji temu aktif pada Kamis, 10 Desember dan Senin, 14 Desember 2026. | K1 mencoba membatalkan kedua janji temu. | Pembatalan 10 Desember ditolak (batas H-2 sudah terlewati) dan pembatalan 14 Desember diterima; 0 pembatalan kurang dari H-2 tersimpan. |
| **AC-N06.1** | Satu Mahasiswa dan satu Konselor yang belum pernah memakai sistem; tidak ada buku panduan yang diberikan. | Mahasiswa diminta memesan satu janji temu; Konselor diminta menambah satu slot dan menerima satu pengajuan. | Ketiga tugas selesai tanpa membuka buku panduan dan tanpa bertanya kepada orang lain. |
| **AC-N07.1** | Laptop penguji hanya memiliki peramban web, tanpa aplikasi tambahan. | Penguji membuka sistem melalui peramban dan menjalankan seluruh skenario normal UC-01 sampai UC-10. | Semua layar pada Subbab 5.1 tampil dan berfungsi tanpa permintaan memasang aplikasi atau plugin. |

## Bab 5 Antarmuka eksternal

### 5.1 Antarmuka pengguna (wireframe)

Satu wireframe untuk setiap layar utama berupa sketsa tata letak, isi, dan tombol tanpa warna atau logo. Data di dalam sketsa adalah data uji (Subbab 3.2).

| Layar | Use case | Isi utama |
|---|---|---|
| **Halaman Masuk** | UC-01 | Isian akun kampus dan kata sandi, tombol “Masuk”, pesan “Akun atau kata sandi salah.” |
| **Dasbor Konselor – Kalender** | UC-02, UC-07, UC-08, UC-09 | Kalender per tanggal, slot dengan status (Tersedia/Terpesan/Ditutup), bagian “Tambah Slot” (tanggal, jam mulai, jam selesai, tombol “Simpan Slot”), tombol “Tutup Slot”, “Batalkan”, “Jadwalkan Ulang”, panel notifikasi pengingat. |
| **Dialog Jadwalkan Ulang** | UC-07 | Jadwal saat ini, pilihan slot Tersedia milik Konselor, tombol “Simpan Jadwal Baru” dan “Kembali”, pesan penolakan pembatalan setelah batas H-2. |
| **Daftar Pengajuan (Konselor)** | UC-06 | Daftar pengajuan Menunggu konfirmasi dengan label Mendesak/Reguler (Mendesak di atas), detail lima isian formulir dan slot, tombol “Terima” dan “Tolak”. |
| **Case Notes (Konselor)** | UC-10 | Isian kata sandi khusus dan tombol “Buka Case Notes”, pesan “Kata sandi salah.”, riwayat case notes urut tanggal sesi, isian catatan sesi baru dan tombol “Simpan Catatan”. |
| **Pilih Slot (Mahasiswa)** | UC-03 | Pilihan tanggal, daftar slot Tersedia (nama Konselor, tanggal, jam), tombol “Pilih”, pesan “Slot sudah terisi. Silakan pilih slot lain.” |
| **Formulir Pendaftaran dan Persetujuan Layanan** | UC-03, UC-04, UC-05 | Ringkasan slot, lima isian formulir, teks persetujuan layanan, kotak centang persetujuan, tombol “Kirim Pengajuan” (nonaktif sampai dicentang), pesan “Wajib diisi”. |
| **Dasbor Mahasiswa** | UC-08, UC-09 | Daftar janji temu milik Mahasiswa beserta status, tombol “Pesan Janji Temu”, panel notifikasi perubahan status dan pengingat. |

`lihat docs/gambar/wireframemasuk.png`

*Gambar 2. Wireframe Halaman Masuk (UC-01)*

`lihat docs/gambar/wireframe_kalender.png`

*Gambar 3. Wireframe Dasbor Konselor – Kalender (UC-02, UC-07, UC-08, UC-09)*

`lihat docs/gambar/wireframe_reskedul.png`

*Gambar 4. Wireframe Dialog Jadwalkan Ulang (UC-07)*

`lihat docs/gambar/wireframe_pengajuan.png`

*Gambar 5. Wireframe Daftar Pengajuan (Konselor) (UC-06)*

`lihat docs/gambar/wireframe_casenotes.png`

*Gambar 6. Wireframe Case Notes (Konselor) (UC-10)*

`lihat docs/gambar/wireframe_pilihslot.png`

*Gambar 7. Wireframe Pilih Slot (Mahasiswa) (UC-03)*

`lihat docs/gambar/wireframe_formulir.png`

*Gambar 8. Wireframe Formulir Pendaftaran dan Persetujuan Layanan (UC-03, UC-04, UC-05)*

`lihat docs/gambar/wireframe_dasbor.png`

*Gambar 9. Wireframe Dasbor Mahasiswa (UC-08, UC-09)*

### 5.2 Sistem lain yang terhubung

| Sistem | Data yang dipertukarkan | Arah |
|---|---|---|
| Tidak ada | Tidak ada pertukaran data dengan sistem lain | Tidak ada |

Tidak ada. Sistem berdiri sendiri: notifikasi hanya in-app sehingga tidak ada layanan WhatsApp, SMS, email, atau push notification yang terhubung; tidak ada payment gateway; dan data klien tidak dikirim ke pihak ketiga (NFR-03). Akun kampus diasumsikan sudah tersedia di dalam sistem sebelum dipakai (Subbab 2.4).

## Bab 6 Lampiran

### 6.1 Ringkasan elisitasi

| Teknik | Narasumber | Tanggal | Temuan utama | Bukti (artefak) |
|---|---|---|---|---|
| Wawancara semi-terstruktur | Narasumber 1 – Konselor Mahasiswa (mahasiswa Program Studi Psikologi) | Tidak tercatat di Laporan M2 | Membuka jadwal konseling saat jadwal kuliah kosong, terutama hari Minggu; perlu identitas umum, rincian masalah, dan client consent; tidak membatalkan mendadak dan menghubungi klien H-2 untuk mengganti jadwal; butuh pengingat (H-1 dinilai cukup) dan penyaringan pendaftar yang tidak memenuhi syarat; butuh case notes untuk track record klien dengan kata sandi saat masuk; tidak perlu fitur tambahan. | Jawaban: Laporan M2 Lampiran 2. Foto wawancara: Gambar 6.1 (Laporan M2 Lampiran 3). |
| Wawancara semi-terstruktur | Narasumber 2 – mahasiswa Program Studi Psikologi | Tidak tercatat di Laporan M2 | Hanya menjawab pertanyaan 2. Data yang disebut: kelebihan dan kekurangan diri, alasan konseling, latar belakang diri, data orang tua, pandangan terhadap diri, masalah yang dirasakan, konselor yang diinginkan, dan pilihan sesi daring/luring. Data orang tua dan sesi daring tidak dimasukkan ke versi 1.0 (keputusan lingkup 2). | Jawaban: Laporan M2 Lampiran 4. Foto wawancara: Gambar 6.2 (Laporan M2 Lampiran 5). |
| Wawancara semi-terstruktur | Narasumber 3 – Konselor Ahli (lulusan Psikologi) | Tidak tercatat di Laporan M2 | Menyesuaikan jadwal konseling dengan kegiatan institusi dan menggeser jadwal bila ada kegiatan mendadak; cukup data dasar (nama, program studi, gambaran masalah, riwayat singkat) sesuai kode etik; kasus mendesak didahulukan, konsultasi biasa dijadwalkan ulang; butuh kalender sederhana; pengingat H-1 dan 30 menit sebelum sesi; case notes dengan kata sandi khusus yang hanya bisa dibuka konselor; asesmen mandiri hanya gambaran awal karena konseling tetap tatap muka. | Jawaban tertulis: Laporan M2 Lampiran 6 (tanpa foto). |
| Studi literatur | Zhao dkk. (2017), tinjauan sistematis sistem janji temu medis berbasis web | Terbit 26 April 2017 | Self-service booking menurunkan angka ketidakhadiran (no-show); pengingat jadwal penting; praktisi butuh keleluasaan mengatur jadwal. | Daftar Pustaka Laporan M2; Laporan M2 Bab 5 poin 6. |
| Analisis solusi sejenis (studi kelayakan) | Google Form + WhatsApp; aplikasi Halodoc | Tidak tercatat di Laporan M2 | Cara manual gratis tetapi rawan bentrok, membutuhkan rekap manual, dan pesan rentan tertumpuk; Halodoc berbayar, terlalu rumit, dan cakupannya umum. | Laporan M2 Bab 1 poin 6. |

*Narasumber ditulis berdasarkan peran, tanpa nama lengkap. Istilah pada jawaban Narasumber 3 disesuaikan ke konteks perguruan tinggi (mahasiswa, konselor, program studi). Bukti foto tersedia untuk Narasumber 1 dan 2.*

### 6.2 Matriks ketertelusuran

Satu baris untuk satu kebutuhan pengguna. Baris tanpa FR berarti kebutuhan yang terlupa; FR tanpa KP berarti fitur yang tidak pernah diminta.

| Kebutuhan pengguna (M2) | Kebutuhan sistem | Use case | Acceptance criteria | Hasil uji (diisi di M4) |
|---|---|---|---|---|
| **UR-01** Konselor mengatur jadwal ketersediaan lewat kalender tanpa bentrok | FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-15, FR-16, FR-21 | UC-02, UC-03, UC-06 | AC-03.1, AC-04.1, AC-05.1, AC-06.1, AC-07.1, AC-08.1, AC-15.1, AC-16.1, AC-21.1 |  |
| **UR-02** Mahasiswa mengisi formulir pendaftaran (asesmen awal) | FR-09, FR-10, FR-11, FR-14, FR-18 | UC-03, UC-04, UC-06 | AC-09.1, AC-10.1, AC-11.1, AC-11.2, AC-14.1, AC-18.1 |  |
| **UR-03** Klien menyetujui persetujuan layanan sebelum pemesanan selesai | FR-12, FR-13, FR-14 | UC-03, UC-05 | AC-12.1, AC-13.1, AC-13.2, AC-14.1 |  |
| **UR-04** Konselor menyaring pendaftar (Terima/Tolak) berdasarkan prioritas | FR-17, FR-18, FR-19, FR-20, FR-21, FR-26 | UC-06, UC-08 | AC-17.1, AC-18.1, AC-19.1, AC-20.1, AC-21.1, AC-26.1 |  |
| **UR-05** Pengingat H-1 dan 30 menit sebelum sesi | FR-28, FR-29, FR-30, NFR-04 | UC-09 | AC-28.1, AC-28.2, AC-29.1, AC-30.1, AC-N04.1 |  |
| **UR-06** Pembatalan maksimal H-2 dan penjadwalan ulang oleh Konselor, status diketahui klien | FR-07, FR-22, FR-23, FR-24, FR-25, FR-26, FR-27, FR-30, NFR-05 | UC-02, UC-07 s.d. UC-09 | AC-07.1, AC-22.1, AC-23.1, AC-24.1, AC-25.1, AC-26.1, AC-27.1, AC-30.1, AC-N05.1 |  |
| **UR-07** Konselor menulis dan menyimpan case notes | FR-31, FR-33, FR-34, NFR-01 | UC-10 | AC-31.1, AC-33.1, AC-34.1, AC-34.2, AC-N01.1 |  |
| **UR-08** Data dan case notes dilindungi kata sandi khusus, hanya untuk konselor yang bersangkutan | FR-01, FR-02, FR-31, FR-32, FR-34, NFR-01, NFR-02, NFR-03 | UC-01, UC-03, UC-06, UC-08, UC-10 | AC-01.1, AC-01.2, AC-02.1, AC-31.1, AC-32.1, AC-34.1, AC-34.2, AC-N01.1, AC-N02.1, AC-N02.2, AC-N03.1 |  |
| **UR-09** Alur jelas tanpa membaca buku panduan | NFR-06, NFR-07 | UC-01 s.d. UC-10 | AC-N06.1, AC-N07.1 |  |

### 6.3 Riwayat revisi

| Versi | Tanggal | Perubahan | Alasan atau temuan penyebab | Oleh |
|---|---|---|---|---|
| 1.0 | 2 Desember 2026 | Versi pertama untuk M3 | — | Hafidz, Malik, Rasya |

### 6.4 Pernyataan penggunaan AI

Tim memakai Claude (Anthropic), sebuah asisten AI, untuk membantu menyusun draf dokumen ini. AI dipakai untuk menurunkan kebutuhan pengguna UR-01 sampai UR-09 dari Laporan M2 menjadi kalimat FR dan NFR berpola EARS, acceptance criteria, dan skenario use case (Bab 3 dan 4); menggambar diagram use case dan sketsa wireframe (Subbab 3.3 dan 5.1); serta memeriksa konsistensi penomoran dan kata yang ambigu di seluruh dokumen. Keputusan lingkup pada Subbab 1.2 ditetapkan oleh tim. AI tidak dipakai untuk mengarang hasil elisitasi: seluruh temuan, narasumber, dan ukuran berasal dari Laporan M2, dan setiap kebutuhan ditelusuri ke UR pada Subbab 6.2. Tim meninjau seluruh isi sebelum dokumen dikumpulkan.

## Daftar periksa sebelum mengumpulkan

Semua butir berikut sudah diperiksa dan dicentang.

- ☑ Setiap FR dan NFR punya ID, prioritas MoSCoW, sumber KP, dan minimal satu acceptance criteria.

- ☑ Setiap kebutuhan memakai “harus”, satu hal per kalimat, dan mengikuti salah satu pola EARS.

- ☑ Tidak ada kata kabur: “cepat”, “mudah”, “aman”, “dll.”, “jika perlu”, “dapat”, “terbaru”, “otomatis” tanpa ukuran atau kondisi yang jelas.

- ☑ Tidak ada solusi teknis di dalam kebutuhan (nama tabel database, framework, bahasa pemrograman), kecuali memang batasan dari pengguna.

- ☑ Setiap KP dari M2 muncul di matriks ketertelusuran, dan setiap FR punya sumber KP.

- ☑ Nomor UC sama di diagram, skenario, dan tabel FR.

- ☑ Notasi aktor di diagram sesuai jenisnya.

- ☑ Setiap use case utama punya skenario normal, dan yang penting punya skenario tidak normal.

- ☑ Istilah domain dijelaskan di glosarium dan dipakai konsisten.

- ☑ Tidak ada “TBD” atau bagian kosong.

- ☑ Riwayat revisi dan pernyataan penggunaan AI sudah diisi.
