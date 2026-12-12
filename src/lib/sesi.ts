/**
 * Sesi login berbasis HTTP-only cookie yang ditandatangani HMAC-SHA256
 * (docs/teknologi.md; asumsi A-5 dan A-62). Masa berlaku 8 jam.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { peranSchema, type Peran } from "./domain";

export const NAMA_COOKIE_SESI = "sesi_konseling";
const MASA_BERLAKU_DETIK = 8 * 60 * 60;

export type IsiSesi = { id: string; peran: Peran; exp: number };

function kunciRahasia(): string {
  return process.env.SESSION_SECRET?.trim() || "kunci-pengembangan-lokal-ganti-melalui-env";
}

function tanda(data: string): string {
  return createHmac("sha256", kunciRahasia()).update(data).digest("base64url");
}

export function buatTokenSesi(id: string, peran: Peran, berlakuDetik = MASA_BERLAKU_DETIK): string {
  const isi: IsiSesi = { id, peran, exp: Math.floor(Date.now() / 1000) + berlakuDetik };
  const data = Buffer.from(JSON.stringify(isi)).toString("base64url");
  return `${data}.${tanda(data)}`;
}

export function bacaTokenSesi(token: string | undefined): IsiSesi | null {
  if (!token) return null;
  const [data, tandaTangan] = token.split(".");
  if (!data || !tandaTangan) return null;
  const diharapkan = Buffer.from(tanda(data));
  const diterima = Buffer.from(tandaTangan);
  if (diharapkan.length !== diterima.length || !timingSafeEqual(diharapkan, diterima)) return null;
  try {
    const isi = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as IsiSesi;
    if (typeof isi.id !== "string" || !peranSchema.safeParse(isi.peran).success) return null;
    // Masa berlaku sesi memakai jam asli, bukan SIMULATED_NOW.
    if (typeof isi.exp !== "number" || isi.exp < Date.now() / 1000) return null;
    return isi;
  } catch {
    return null;
  }
}

export async function simpanSesi(id: string, peran: Peran) {
  (await cookies()).set(NAMA_COOKIE_SESI, buatTokenSesi(id, peran), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MASA_BERLAKU_DETIK,
  });
}

export async function hapusSesi() {
  (await cookies()).delete(NAMA_COOKIE_SESI);
}

export async function bacaSesi(): Promise<IsiSesi | null> {
  return bacaTokenSesi((await cookies()).get(NAMA_COOKIE_SESI)?.value);
}
