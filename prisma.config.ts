import "dotenv/config";
import { defineConfig } from "prisma/config";

// Basis data SQLite lokal: prisma/dev.db (docs/teknologi.md).
// Nilai bawaan dipakai bila .env belum dibuat, agar `npx prisma db push`
// langsung bisa dijalankan setelah `npm install`.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  },
});
