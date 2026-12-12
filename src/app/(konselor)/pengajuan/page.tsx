import type { Metadata } from "next";
import { aksesPeran } from "@/lib/auth";
import { TampilanPengajuan } from "./TampilanPengajuan";

export const metadata: Metadata = { title: "Pengajuan · Layanan Konseling Kampus" };

export default async function HalamanPengajuan({ searchParams }: PageProps<"/pengajuan">) {
  const { pengguna, diizinkan } = await aksesPeran("KONSELOR");
  if (!diizinkan) return null;
  const { diputuskan } = await searchParams;
  return <TampilanPengajuan konselorId={pengguna.id} diputuskan={typeof diputuskan === "string" ? diputuskan : undefined} />;
}
