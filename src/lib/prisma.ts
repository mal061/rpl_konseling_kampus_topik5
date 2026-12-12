import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "@/generated/prisma/client";

/** Lokasi basis data SQLite lokal (docs/teknologi.md). */
export const DATABASE_URL = process.env.DATABASE_URL ?? "file:./prisma/dev.db";

function buatPrismaClient() {
  return new PrismaClient({ adapter: new PrismaLibSql({ url: DATABASE_URL }) });
}

// Satu instance saja selama `next dev` (hot reload membuat modul dimuat ulang).
const globalUntukPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalUntukPrisma.prisma ?? buatPrismaClient();

if (process.env.NODE_ENV !== "production") globalUntukPrisma.prisma = prisma;
