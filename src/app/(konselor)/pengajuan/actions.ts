"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { penggunaDenganPeran } from "@/lib/auth";
import { putuskanPengajuan, type Keputusan } from "@/lib/layanan/janji-temu";

/** UC-06: FR-19 (Terima), FR-20 dan FR-21 (Tolak), beserta notifikasi ke Mahasiswa. */
export async function putuskanPengajuanAction(janjiTemuId: string, keputusan: Keputusan): Promise<{ pesan: string }> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  if (keputusan !== "TERIMA" && keputusan !== "TOLAK") return { pesan: "Keputusan tidak dikenal." };

  const hasil = await putuskanPengajuan(pengguna.id, janjiTemuId, keputusan);
  if (!hasil.ok) return { pesan: hasil.pesan };

  revalidatePath("/", "layout");
  redirect(`/pengajuan?diputuskan=${keputusan === "TERIMA" ? "diterima" : "ditolak"}`);
}
