"use server";

import { revalidatePath } from "next/cache";
import { modePengujianAktif, simpanWaktuSimulasi } from "@/lib/waktu-simulasi";

/**
 * Panel "Simulasi Waktu Sistem (Mode Pengujian)": menyetel jam sistem simulasi
 * (format "YYYY-MM-DDTHH:mm", WIB) atau mengembalikannya ke jam asli (null).
 */
export async function setelWaktuSimulasi(nilai: string | null): Promise<{ ok: boolean; pesan?: string }> {
  if (!modePengujianAktif()) return { ok: false, pesan: "Mode pengujian tidak aktif." };
  if (nilai === null) {
    simpanWaktuSimulasi(null);
  } else {
    if (typeof nilai !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(nilai)) {
      return { ok: false, pesan: "Format waktu tidak valid." };
    }
    const waktu = new Date(`${nilai}:00+07:00`);
    if (Number.isNaN(waktu.getTime())) return { ok: false, pesan: "Format waktu tidak valid." };
    simpanWaktuSimulasi(waktu);
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
