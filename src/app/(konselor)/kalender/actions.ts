"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { penggunaDenganPeran } from "@/lib/auth";
import { batalkanJanjiTemu, jadwalkanUlangJanjiTemu } from "@/lib/layanan/janji-temu";
import { tambahSlot, tutupSlot, type HasilTambahSlot } from "@/lib/layanan/slot";
import type { IsianSlot } from "@/lib/validasi";

/** UC-02 Skenario Normal 1: FR-04, FR-05. */
export async function tambahSlotAction(isian: IsianSlot): Promise<HasilTambahSlot> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  const hasil = await tambahSlot(pengguna.id, isian);
  if (hasil.ok) revalidatePath("/", "layout");
  return hasil;
}

/** UC-02 Skenario Alternatif-1: FR-06. */
export async function tutupSlotAction(slotId: string): Promise<{ ok: boolean; pesan?: string }> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  const hasil = await tutupSlot(pengguna.id, slotId);
  if (hasil.ok) revalidatePath("/", "layout");
  return hasil;
}

/** UC-07 Skenario Normal 1 / Tidak Normal-1: FR-22, FR-23, FR-25, NFR-05. */
export async function batalkanJanjiTemuAction(janjiTemuId: string): Promise<{ ok: boolean; pesan?: string }> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  const hasil = await batalkanJanjiTemu(pengguna.id, janjiTemuId);
  if (hasil.ok) revalidatePath("/", "layout");
  return hasil;
}

/** UC-07 Skenario Alternatif-1: FR-24, FR-25. */
export async function jadwalkanUlangAction(janjiTemuId: string, slotBaruId: string): Promise<{ ok: boolean; pesan?: string; tanggal?: string }> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  const hasil = await jadwalkanUlangJanjiTemu(pengguna.id, janjiTemuId, slotBaruId);
  if (hasil.ok) revalidatePath("/", "layout");
  return hasil;
}
