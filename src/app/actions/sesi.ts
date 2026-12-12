"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { halamanAwal } from "@/lib/auth";
import type { Peran } from "@/lib/domain";
import { hapusSesi, simpanSesi } from "@/lib/sesi";
import { masukSchema } from "@/lib/validasi";

const PESAN_MASUK_GAGAL = "Akun atau kata sandi salah.";

// Hash pembanding agar waktu respons akun tidak terdaftar mirip dengan kata sandi salah (A-3).
const HASH_PEMBANDING = bcrypt.hashSync("pembanding-akun-tidak-terdaftar", 10);

/** UC-01: FR-01, FR-02. */
export async function masuk(isian: { namaPengguna: string; kataSandi: string }): Promise<{ pesan: string }> {
  const hasil = masukSchema.safeParse(isian);
  if (!hasil.success) return { pesan: PESAN_MASUK_GAGAL };

  const pengguna = await prisma.pengguna.findUnique({
    where: { namaPengguna: hasil.data.namaPengguna },
    select: { id: true, peran: true, kataSandiHash: true },
  });
  const cocok = await bcrypt.compare(hasil.data.kataSandi, pengguna?.kataSandiHash ?? HASH_PEMBANDING);
  if (!pengguna || !cocok) return { pesan: PESAN_MASUK_GAGAL };

  const peran = pengguna.peran as Peran;
  await simpanSesi(pengguna.id, peran);
  redirect(halamanAwal(peran));
}

export async function keluar() {
  await hapusSesi();
  redirect("/masuk");
}
