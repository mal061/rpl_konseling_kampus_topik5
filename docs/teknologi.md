\# Spesifikasi Teknologi Implementasi



\- \*\*Platform:\*\* Aplikasi web, berjalan 100% lokal di Windows (tanpa Docker, tanpa server database terpisah, dan tanpa layanan cloud eksternal).

\- \*\*Bahasa Pemrograman:\*\* TypeScript (strict mode).

\- \*\*Framework Full-Stack:\*\* Next.js (App Router).

\- \*\*Database \& ORM:\*\* SQLite (file lokal `dev.db`) menggunakan Prisma ORM agar migrasi dan \*seeding\* data mudah dijalankan di Windows tanpa kompilasi \*native\* C++.

\- \*\*Tampilan (UI) \& Ikon:\*\* Tailwind CSS dan Lucide React.

\- \*\*Autentikasi \& Sesi Lokal:\*\* Manajemen sesi berbasis HTTP-only cookie lokal (tanpa OAuth eksternal), mendukung login akun pengujian bawaan.

\- \*\*Validasi Input:\*\* Zod untuk validasi sisi klien dan server.

\- \*\*Integrasi Eksternal:\*\* Tidak menggunakan layanan email/SMTP atau gateway eksternal sungguhan; seluruh notifikasi dan pengingat disimulasikan di dalam aplikasi secara lokal.

\- \*\*Perintah Standar Proyek:\*\* Mendukung `npm install`, `npx prisma db push`, `npm run seed` (untuk mengisi data awal pengujian), dan `npm run dev` pada `http://localhost:3000`.

