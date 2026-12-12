"use server";

import { redirect } from "next/navigation";
import { penggunaDenganPeran } from "@/lib/auth";
import { bukaCaseNotes, simpanCaseNote, type HasilBuka, type HasilSimpan } from "@/lib/layanan/case-notes";

/** UC-10 langkah 3–4: FR-31, FR-32, FR-34. Hanya Konselor; Mahasiswa diarahkan ke /masuk. */
export async function bukaCaseNotesAction(mahasiswaId: string, kataSandiKhusus: string): Promise<HasilBuka> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  return bukaCaseNotes(pengguna.id, mahasiswaId, kataSandiKhusus);
}

/** UC-10 langkah 5–6: FR-33. */
export async function simpanCatatanAction(
  mahasiswaId: string,
  token: string,
  janjiTemuId: string,
  isi: string,
): Promise<HasilSimpan> {
  const pengguna = await penggunaDenganPeran("KONSELOR");
  if (!pengguna) redirect("/masuk");
  return simpanCaseNote(pengguna.id, mahasiswaId, token, janjiTemuId, isi);
}
