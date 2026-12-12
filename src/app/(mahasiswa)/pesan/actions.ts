"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { penggunaDenganPeran } from "@/lib/auth";
import { ajukanJanjiTemu } from "@/lib/layanan/janji-temu";
import type { GalatIsian, IsianFormulir } from "@/lib/validasi";

export type HasilKirimPengajuan = { galat?: GalatIsian; pesan?: string };

/** UC-03 langkah 6–8: FR-14, FR-15, FR-16. */
export async function kirimPengajuan(
  slotId: string,
  isian: IsianFormulir,
  persetujuanLayanan: boolean,
): Promise<HasilKirimPengajuan> {
  const pengguna = await penggunaDenganPeran("MAHASISWA");
  if (!pengguna) redirect("/masuk");

  const hasil = await ajukanJanjiTemu(pengguna.id, slotId, isian, persetujuanLayanan);
  if (hasil.ok) {
    revalidatePath("/", "layout");
    redirect("/dasbor?terkirim=1");
  }

  switch (hasil.alasan) {
    case "galat-isian":
      return { galat: hasil.galat };
    case "tanpa-persetujuan":
      return { pesan: "Centang persetujuan layanan sebelum mengirim pengajuan." };
    case "tidak-ditemukan":
    case "slot-terisi":
      // UC-03 TN-1: tampilkan pesan dan kembali ke daftar slot Tersedia.
      redirect("/pesan?galat=slot-terisi");
    case "slot-lewat":
      redirect("/pesan?galat=slot-lewat");
  }
}
