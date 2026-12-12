import type { Metadata } from "next";
import { aksesPeran } from "@/lib/auth";
import { TampilanPengajuan } from "../TampilanPengajuan";

export const metadata: Metadata = { title: "Detail Pengajuan · Layanan Konseling Kampus" };

/** Detail satu pengajuan; alamat ini dipakai untuk uji akses langsung (A-35, AC-N02.2). */
export default async function HalamanDetailPengajuan({ params }: PageProps<"/pengajuan/[id]">) {
  const { pengguna, diizinkan } = await aksesPeran("KONSELOR");
  if (!diizinkan) return null;
  const { id } = await params;
  return <TampilanPengajuan konselorId={pengguna.id} idTerpilih={id} />;
}
